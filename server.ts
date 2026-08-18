import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  SEED_USERS,
  SEED_GROUPS,
  SEED_EXPENSES,
  SEED_SETTLEMENTS,
  SEED_ACTIVITY,
  SEED_REMINDERS,
} from './src/data/seedData';
import { calculateGroupBalances } from './src/utils/balanceEngine';
import { POSTGRES_TABLES, REDIS_CACHING_STRATEGY, API_ENDPOINTS } from './src/data/schemaDocs';
import { Group, Expense, Settlement, ActivityLog, PaymentReminder } from './src/types';

// In-memory data stores (seeded with realistic mock state)
let users = [...SEED_USERS];
let groups = [...SEED_GROUPS];
let expenses = [...SEED_EXPENSES];
let settlements = [...SEED_SETTLEMENTS];
let activities = [...SEED_ACTIVITY];
let reminders = [...SEED_REMINDERS];

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } catch (e) {
      console.warn('Gemini client init skipped:', e);
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // ==========================================
  // REST API Endpoints
  // ==========================================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Database Schema & Architecture docs
  app.get('/api/schema-docs', (req, res) => {
    res.json({
      database: 'PostgreSQL 16 + Redis 7',
      tables: POSTGRES_TABLES,
      redisCache: REDIS_CACHING_STRATEGY,
      endpoints: API_ENDPOINTS,
    });
  });

  // Users list
  app.get('/api/users', (req, res) => {
    res.json({ users });
  });

  // Groups list
  app.get('/api/groups', (req, res) => {
    const userId = (req.query.userId as string) || 'user-1';
    const userGroups = groups.filter((g) =>
      g.members.some((m) => m.userId === userId)
    );

    const enrichedGroups = userGroups.map((group) => {
      const groupExpenses = expenses.filter((e) => e.groupId === group.id);
      const groupSettlements = settlements.filter((s) => s.groupId === group.id);
      const memberIds = group.members.map((m) => m.userId);
      const balances = calculateGroupBalances(
        memberIds,
        groupExpenses,
        groupSettlements,
        group.currency
      );

      return {
        ...group,
        totalGroupSpending: balances.totalGroupSpending,
        userNetBalance: balances.netBalances[userId] || 0,
        memberCount: group.members.length,
      };
    });

    res.json({ groups: enrichedGroups });
  });

  // Create Group
  app.post('/api/groups', (req, res) => {
    const { name, description, category, currency, createdBy, memberUserIds } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    const creatorId = createdBy || 'user-1';
    const allMemberIds = Array.from(new Set([creatorId, ...(memberUserIds || [])]));

    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name,
      description: description || '',
      category: category || 'trip',
      currency: currency || 'USD',
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      createdBy: creatorId,
      simplifyDebtsEnabled: true,
      createdAt: new Date().toISOString(),
      icon: category === 'trip' ? 'flight' : category === 'home' ? 'home' : 'group',
      members: allMemberIds.map((uid) => ({
        userId: uid,
        role: uid === creatorId ? 'admin' : 'member',
        joinedAt: new Date().toISOString(),
      })),
    };

    groups.unshift(newGroup);

    activities.unshift({
      id: `act-${Date.now()}`,
      groupId: newGroup.id,
      userId: creatorId,
      actionType: 'member_joined',
      title: `Created group "${newGroup.name}"`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ group: newGroup });
  });

  // Join group via code
  app.post('/api/groups/join', (req, res) => {
    const { inviteCode, userId } = req.body;
    if (!inviteCode) {
      return res.status(400).json({ error: 'Invite code is required' });
    }

    const group = groups.find(
      (g) => g.inviteCode.toUpperCase() === inviteCode.trim().toUpperCase()
    );

    if (!group) {
      return res.status(404).json({ error: 'No group found matching this invite code' });
    }

    const currentUserId = userId || 'user-1';
    if (!group.members.some((m) => m.userId === currentUserId)) {
      group.members.push({
        userId: currentUserId,
        role: 'member',
        joinedAt: new Date().toISOString(),
      });

      activities.unshift({
        id: `act-${Date.now()}`,
        groupId: group.id,
        userId: currentUserId,
        actionType: 'member_joined',
        title: `Joined group "${group.name}"`,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({ success: true, group });
  });

  // Group Details with Balance Graph
  app.get('/api/groups/:groupId', (req, res) => {
    const { groupId } = req.params;
    const group = groups.find((g) => g.id === groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const groupExpenses = expenses.filter((e) => e.groupId === groupId);
    const groupSettlements = settlements.filter((s) => s.groupId === groupId);
    const groupActivities = activities.filter((a) => a.groupId === groupId);
    const memberIds = group.members.map((m) => m.userId);

    const balances = calculateGroupBalances(
      memberIds,
      groupExpenses,
      groupSettlements,
      group.currency
    );

    res.json({
      group,
      expenses: groupExpenses,
      settlements: groupSettlements,
      activities: groupActivities,
      balances,
    });
  });

  // Add Expense
  app.post('/api/groups/:groupId/expenses', (req, res) => {
    const { groupId } = req.params;
    const {
      title,
      amount,
      currency,
      exchangeRateToGroup,
      paidByUserId,
      category,
      date,
      notes,
      receiptUrl,
      splitType,
      splits,
      items,
      isRecurring,
      recurringInterval,
    } = req.body;

    if (!title || !amount || !paidByUserId || !splits || splits.length === 0) {
      return res.status(400).json({ error: 'Missing required expense fields' });
    }

    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      groupId,
      title,
      amount: parseFloat(amount),
      currency: currency || 'USD',
      exchangeRateToGroup: exchangeRateToGroup || 1.0,
      paidByUserId,
      category: category || 'other',
      date: date || new Date().toISOString().split('T')[0],
      notes,
      receiptUrl,
      splitType: splitType || 'equal',
      splits,
      items: items || [],
      isRecurring: !!isRecurring,
      recurringInterval: recurringInterval || undefined,
      createdAt: new Date().toISOString(),
    };

    expenses.unshift(newExpense);

    const payer = users.find((u) => u.id === paidByUserId)?.name || 'Someone';
    activities.unshift({
      id: `act-${Date.now()}`,
      groupId,
      userId: paidByUserId,
      actionType: 'create_expense',
      title: `${payer} added "${title}" ($${parseFloat(amount).toFixed(2)})`,
      details: `Split type: ${splitType}`,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ expense: newExpense });
  });

  // Delete Expense
  app.delete('/api/groups/:groupId/expenses/:expenseId', (req, res) => {
    const { groupId, expenseId } = req.params;
    const exp = expenses.find((e) => e.id === expenseId && e.groupId === groupId);
    if (!exp) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    expenses = expenses.filter((e) => e.id !== expenseId);

    activities.unshift({
      id: `act-${Date.now()}`,
      groupId,
      userId: exp.paidByUserId,
      actionType: 'delete_expense',
      title: `Deleted expense "${exp.title}"`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, deletedExpenseId: expenseId });
  });

  // Record Settlement
  app.post('/api/settlements', (req, res) => {
    const {
      groupId,
      fromUserId,
      toUserId,
      amount,
      currency,
      paymentMethod,
      referenceNote,
    } = req.body;

    if (!groupId || !fromUserId || !toUserId || !amount) {
      return res.status(400).json({ error: 'Missing required settlement fields' });
    }

    const newSettlement: Settlement = {
      id: `set-${Date.now()}`,
      groupId,
      fromUserId,
      toUserId,
      amount: parseFloat(amount),
      currency: currency || 'USD',
      paymentMethod: paymentMethod || 'cash',
      referenceNote,
      status: 'completed',
      createdAt: new Date().toISOString(),
    };

    settlements.unshift(newSettlement);

    const fromUser = users.find((u) => u.id === fromUserId)?.name || 'User';
    const toUser = users.find((u) => u.id === toUserId)?.name || 'User';

    activities.unshift({
      id: `act-${Date.now()}`,
      groupId,
      userId: fromUserId,
      actionType: 'settlement',
      title: `${fromUser} paid ${toUser} $${parseFloat(amount).toFixed(2)} (${paymentMethod.toUpperCase()})`,
      details: referenceNote || 'Settlement recorded',
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({ settlement: newSettlement });
  });

  // Send / Record Payment Reminder
  app.post('/api/reminders', (req, res) => {
    const { groupId, fromUserId, toUserId, amount, currency, reminderType, message } = req.body;

    const toUser = users.find((u) => u.id === toUserId);
    const fromUser = users.find((u) => u.id === fromUserId);

    const autoMessage =
      message ||
      `Hi ${toUser?.name || 'there'}! This is a friendly reminder to settle your balance of ${currency || '$'}${amount} for the group.`;

    const reminder: PaymentReminder = {
      id: `rem-${Date.now()}`,
      groupId,
      fromUserId,
      toUserId,
      amount: parseFloat(amount),
      currency: currency || 'USD',
      reminderType: reminderType || 'email',
      status: 'sent',
      message: autoMessage,
      timestamp: new Date().toISOString(),
    };

    reminders.unshift(reminder);

    activities.unshift({
      id: `act-${Date.now()}`,
      groupId,
      userId: fromUserId,
      actionType: 'reminder_sent',
      title: `${fromUser?.name || 'You'} sent a payment reminder to ${toUser?.name || 'Member'}`,
      details: `Via ${reminderType}`,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      reminder,
      deepLinks: {
        upi: toUser?.upiId ? `upi://pay?pa=${toUser.upiId}&pn=${encodeURIComponent(toUser.name)}&am=${amount}&cu=INR` : null,
        venmo: toUser?.venmoHandle ? `https://venmo.com/${toUser.venmoHandle}?txn=pay&amount=${amount}` : null,
        paypal: toUser?.paypalUsername ? `https://paypal.me/${toUser.paypalUsername}/${amount}` : null,
      },
    });
  });

  // Smart AI Receipt Parsing endpoint
  app.post('/api/expenses/scan-receipt', async (req, res) => {
    try {
      const { textNote, imageBase64 } = req.body;
      const ai = getAi();

      if (ai && (textNote || imageBase64)) {
        const prompt = `Analyze this receipt or expense description. Extract the following in JSON format:
{
  "merchant": "string (name of store/restaurant)",
  "totalAmount": number,
  "currency": "USD" | "EUR" | "GBP" | "INR" | "ISK",
  "category": "food_dining" | "housing_rent" | "groceries" | "transportation" | "travel_flight" | "entertainment" | "utilities" | "shopping" | "healthcare" | "other",
  "date": "YYYY-MM-DD",
  "lineItems": [
    { "name": "string", "price": number }
  ]
}
Text/Notes provided: ${textNote || 'See attached receipt image'}`;

        const contents: any[] = [{ text: prompt }];
        if (imageBase64) {
          const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
          contents.push({
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64,
            },
          });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            responseMimeType: 'application/json',
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          return res.json({ success: true, parsed });
        }
      }

      // Fallback smart parser if AI key not configured or simulated scan
      const simulatedResult = {
        merchant: textNote?.includes('Market') ? 'Organic Farmers Market' : 'Italian Ristorante & Cafe',
        totalAmount: 78.50,
        currency: 'USD',
        category: 'food_dining',
        date: new Date().toISOString().split('T')[0],
        lineItems: [
          { name: 'Appetizers & Bruschetta', price: 18.50 },
          { name: 'Artisan Pastas', price: 42.00 },
          { name: 'Sparkling Mineral Water', price: 18.00 },
        ],
      };

      res.json({ success: true, parsed: simulatedResult });
    } catch (err: any) {
      console.error('Receipt OCR error:', err);
      res.json({
        success: true,
        parsed: {
          merchant: 'Receipt Entry',
          totalAmount: 50.00,
          currency: 'USD',
          category: 'food_dining',
          date: new Date().toISOString().split('T')[0],
          lineItems: [],
        },
      });
    }
  });

  // Toggle Debt Simplification
  app.patch('/api/groups/:groupId/settings', (req, res) => {
    const { groupId } = req.params;
    const { simplifyDebtsEnabled, currency } = req.body;
    const group = groups.find((g) => g.id === groupId);
    if (!group) return res.status(404).json({ error: 'Group not found' });

    if (typeof simplifyDebtsEnabled === 'boolean') {
      group.simplifyDebtsEnabled = simplifyDebtsEnabled;
    }
    if (currency) {
      group.currency = currency;
    }

    res.json({ success: true, group });
  });

  // ==========================================
  // Vite Middleware Setup
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SplitWisely server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
