import React, { useState, useEffect } from 'react';
import { User, Group, Expense, Settlement, ActivityLog, PaymentReminder } from './types';
import {
  SEED_USERS,
  SEED_GROUPS,
  SEED_EXPENSES,
  SEED_SETTLEMENTS,
  SEED_ACTIVITY,
  SEED_REMINDERS,
} from './data/seedData';
import { calculateGroupBalances } from './utils/balanceEngine';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { GroupDetailView } from './components/GroupDetailView';
import { AddExpenseModal } from './components/AddExpenseModal';
import { SettleUpModal } from './components/SettleUpModal';
import { PaymentReminderModal } from './components/PaymentReminderModal';
import { ReportsView } from './components/ReportsView';
import { ArchitectureModal } from './components/ArchitectureModal';
import { CreateGroupModal } from './components/CreateGroupModal';
import { ActivityView } from './components/ActivityView';
import { LoginView } from './components/LoginView';

export default function App() {
  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem('sw_current_user') || 'user-1';
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('sw_is_authenticated') === 'true';
  });
  const [groups, setGroups] = useState<Group[]>(SEED_GROUPS);
  const [expenses, setExpenses] = useState<Expense[]>(SEED_EXPENSES);
  const [settlements, setSettlements] = useState<Settlement[]>(SEED_SETTLEMENTS);
  const [activities, setActivities] = useState<ActivityLog[]>(SEED_ACTIVITY);
  const [reminders, setReminders] = useState<PaymentReminder[]>(SEED_REMINDERS);

  // Navigation State
  const [currentTab, setCurrentTab] = useState<
    'dashboard' | 'groups' | 'activity' | 'reports' | 'architecture'
  >('dashboard');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  // Modals
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [addExpenseInitialGroupId, setAddExpenseInitialGroupId] = useState<string | undefined>();

  const [showSettleUp, setShowSettleUp] = useState(false);
  const [settleUpGroupId, setSettleUpGroupId] = useState<string | undefined>();
  const [settleUpTargetUserId, setSettleUpTargetUserId] = useState<string | undefined>();
  const [settleUpAmount, setSettleUpAmount] = useState<number | undefined>();

  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderGroupId, setReminderGroupId] = useState<string | null>(null);
  const [reminderTargetUserId, setReminderTargetUserId] = useState<string | null>(null);
  const [reminderAmount, setReminderAmount] = useState<number>(0);

  const [groupModalState, setGroupModalState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'join';
  }>({ isOpen: false, mode: 'create' });

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  // Try fetching from server backend on initial mount
  useEffect(() => {
    fetch('/api/users')
      .then((res) => res.json())
      .then((data) => {
        if (data.users && data.users.length > 0) setUsers(data.users);
      })
      .catch(() => {
        // use local seed state
      });
  }, []);

  // Compute Enriched Groups with live balances
  const enrichedGroups = groups.map((g) => {
    const groupExp = expenses.filter((e) => e.groupId === g.id);
    const groupSet = settlements.filter((s) => s.groupId === g.id);
    const memberIds = g.members.map((m) => m.userId);
    const balances = calculateGroupBalances(memberIds, groupExp, groupSet, g.currency);

    return {
      ...g,
      totalGroupSpending: balances.totalGroupSpending,
      userNetBalance: balances.netBalances[currentUserId] || 0,
      memberCount: g.members.length,
    };
  });

  // Handle Adding Expense
  const handleSaveExpense = async (expenseData: any) => {
    const newExp: Expense = {
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...expenseData,
    };

    setExpenses([newExp, ...expenses]);

    const payer = users.find((u) => u.id === expenseData.paidByUserId)?.name || 'Someone';
    const newAct: ActivityLog = {
      id: `act-${Date.now()}`,
      groupId: expenseData.groupId,
      userId: expenseData.paidByUserId,
      actionType: 'create_expense',
      title: `${payer} added "${expenseData.title}" ($${expenseData.amount.toFixed(2)})`,
      details: `Split type: ${expenseData.splitType}`,
      timestamp: new Date().toISOString(),
    };
    setActivities([newAct, ...activities]);

    setShowAddExpense(false);

    // Call backend API in background
    fetch(`/api/groups/${expenseData.groupId}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expenseData),
    }).catch(() => {});
  };

  // Handle Deleting Expense
  const handleDeleteExpense = (expenseId: string) => {
    const exp = expenses.find((e) => e.id === expenseId);
    if (!exp) return;

    setExpenses(expenses.filter((e) => e.id !== expenseId));

    if (exp) {
      setActivities([
        {
          id: `act-${Date.now()}`,
          groupId: exp.groupId,
          userId: currentUserId,
          actionType: 'delete_expense',
          title: `Deleted expense "${exp.title}"`,
          timestamp: new Date().toISOString(),
        },
        ...activities,
      ]);
    }
  };

  // Handle Settle Up Confirmation
  const handleConfirmSettlement = async (settlementData: any) => {
    const newSet: Settlement = {
      id: `set-${Date.now()}`,
      status: 'completed',
      createdAt: new Date().toISOString(),
      ...settlementData,
    };

    setSettlements([newSet, ...settlements]);

    const fromUser = users.find((u) => u.id === settlementData.fromUserId)?.name || 'User';
    const toUser = users.find((u) => u.id === settlementData.toUserId)?.name || 'User';

    const newAct: ActivityLog = {
      id: `act-${Date.now()}`,
      groupId: settlementData.groupId,
      userId: settlementData.fromUserId,
      actionType: 'settlement',
      title: `${fromUser} paid ${toUser} $${settlementData.amount.toFixed(2)} (${settlementData.paymentMethod.toUpperCase()})`,
      details: settlementData.referenceNote || 'Settlement recorded',
      timestamp: new Date().toISOString(),
    };
    setActivities([newAct, ...activities]);

    setShowSettleUp(false);

    // Sync to backend
    fetch('/api/settlements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settlementData),
    }).catch(() => {});
  };

  // Handle Send Payment Reminder
  const handleSendReminder = (reminderData: any) => {
    const reminder: PaymentReminder = {
      id: `rem-${Date.now()}`,
      status: 'sent',
      timestamp: new Date().toISOString(),
      ...reminderData,
    };

    setReminders([reminder, ...reminders]);

    const fromU = users.find((u) => u.id === reminderData.fromUserId)?.name || 'You';
    const toU = users.find((u) => u.id === reminderData.toUserId)?.name || 'Member';

    setActivities([
      {
        id: `act-${Date.now()}`,
        groupId: reminderData.groupId,
        userId: reminderData.fromUserId,
        actionType: 'reminder_sent',
        title: `${fromU} sent a payment reminder to ${toU}`,
        details: `Via ${reminderData.reminderType}`,
        timestamp: new Date().toISOString(),
      },
      ...activities,
    ]);

    // Send to backend
    fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reminderData),
    }).catch(() => {});
  };

  // Handle Create Group
  const handleCreateGroup = (groupData: any) => {
    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: groupData.name,
      description: groupData.description || '',
      category: groupData.category || 'trip',
      currency: groupData.currency || 'USD',
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      createdBy: currentUserId,
      simplifyDebtsEnabled: true,
      createdAt: new Date().toISOString(),
      icon: groupData.category === 'trip' ? 'flight' : 'group',
      members: groupData.memberUserIds.map((uid: string) => ({
        userId: uid,
        role: uid === currentUserId ? 'admin' : 'member',
        joinedAt: new Date().toISOString(),
      })),
    };

    setGroups([newGroup, ...groups]);
    setGroupModalState({ isOpen: false, mode: 'create' });
    setSelectedGroupId(newGroup.id);
  };

  // Handle Join Group
  const handleJoinGroup = (code: string) => {
    const found = groups.find(
      (g) => g.inviteCode.toUpperCase() === code.trim().toUpperCase()
    );
    if (!found) {
      alert(`No group found with invite code: "${code}". Please check the code and try again.`);
      return;
    }

    if (!found.members.some((m) => m.userId === currentUserId)) {
      const updated = {
        ...found,
        members: [
          ...found.members,
          { userId: currentUserId, role: 'member' as const, joinedAt: new Date().toISOString() },
        ],
      };
      setGroups(groups.map((g) => (g.id === found.id ? updated : g)));
    }

    setGroupModalState({ isOpen: false, mode: 'create' });
    setSelectedGroupId(found.id);
  };

  // Handle Toggle Debt Simplification
  const handleToggleDebtSimplification = (enabled: boolean) => {
    if (!selectedGroupId) return;
    setGroups(
      groups.map((g) =>
        g.id === selectedGroupId ? { ...g, simplifyDebtsEnabled: enabled } : g
      )
    );
  };

  // Auth Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUserId(user.id);
    setIsAuthenticated(true);
    localStorage.setItem('sw_current_user', user.id);
    localStorage.setItem('sw_is_authenticated', 'true');
  };

  const handleRegisterUser = (newUser: User) => {
    setUsers((prev) => [newUser, ...prev]);
    // Also auto-add new user to groups so they can experience the app immediately
    setGroups((prevGroups) =>
      prevGroups.map((g, i) =>
        i === 0
          ? {
              ...g,
              members: [
                ...g.members,
                { userId: newUser.id, role: 'member' as const, joinedAt: new Date().toISOString() },
              ],
            }
          : g
      )
    );
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('sw_is_authenticated');
  };

  // If not authenticated, display full-page LoginView
  if (!isAuthenticated) {
    return (
      <LoginView
        allUsers={users}
        onLoginSuccess={handleLoginSuccess}
        onRegisterUser={handleRegisterUser}
      />
    );
  }

  // Selected Group computation
  const activeSelectedGroup = groups.find((g) => g.id === selectedGroupId);
  const activeGroupBalances = activeSelectedGroup
    ? calculateGroupBalances(
        activeSelectedGroup.members.map((m) => m.userId),
        expenses.filter((e) => e.groupId === activeSelectedGroup.id),
        settlements.filter((s) => s.groupId === activeSelectedGroup.id),
        activeSelectedGroup.currency
      )
    : null;

  return (
    <div className="min-h-screen bg-[#0a0c10] text-[#f3f4f6] flex flex-col font-body selection:bg-[#00d68f]/30 selection:text-[#85f8c4]">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          setSelectedGroupId(null);
        }}
        currentUser={currentUser}
        allUsers={users}
        onSwitchUser={(uid) => {
          setCurrentUserId(uid);
          localStorage.setItem('sw_current_user', uid);
        }}
        onLogout={handleLogout}
        activities={activities}
        reminders={reminders}
        onOpenCreateGroup={() => setGroupModalState({ isOpen: true, mode: 'create' })}
        onOpenJoinGroup={() => setGroupModalState({ isOpen: true, mode: 'join' })}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {selectedGroupId && activeSelectedGroup && activeGroupBalances ? (
          <GroupDetailView
            group={activeSelectedGroup}
            currentUser={currentUser}
            allUsers={users}
            expenses={expenses}
            settlements={settlements}
            activities={activities}
            balances={activeGroupBalances}
            onBack={() => setSelectedGroupId(null)}
            onOpenAddExpense={(gid) => {
              setAddExpenseInitialGroupId(gid);
              setShowAddExpense(true);
            }}
            onOpenSettleUp={(gid, targetUserId, amount) => {
              setSettleUpGroupId(gid);
              setSettleUpTargetUserId(targetUserId);
              setSettleUpAmount(amount);
              setShowSettleUp(true);
            }}
            onOpenReminder={(gid, targetUserId, amount) => {
              setReminderGroupId(gid);
              setReminderTargetUserId(targetUserId);
              setReminderAmount(amount);
              setShowReminderModal(true);
            }}
            onDeleteExpense={handleDeleteExpense}
            onToggleDebtSimplification={handleToggleDebtSimplification}
          />
        ) : currentTab === 'dashboard' || currentTab === 'groups' ? (
          <DashboardView
            groups={enrichedGroups}
            allUsers={users}
            currentUser={currentUser}
            expenses={expenses}
            settlements={settlements}
            onSelectGroup={(gid) => setSelectedGroupId(gid)}
            onOpenAddExpense={(gid) => {
              setAddExpenseInitialGroupId(gid);
              setShowAddExpense(true);
            }}
            onOpenSettleUp={(gid) => {
              setSettleUpGroupId(gid);
              setSettleUpTargetUserId(undefined);
              setSettleUpAmount(undefined);
              setShowSettleUp(true);
            }}
            onOpenCreateGroup={() => setGroupModalState({ isOpen: true, mode: 'create' })}
            onOpenJoinGroup={() => setGroupModalState({ isOpen: true, mode: 'join' })}
          />
        ) : currentTab === 'activity' ? (
          <ActivityView
            activities={activities}
            allUsers={users}
            groups={groups}
            onSelectGroup={(gid) => setSelectedGroupId(gid)}
          />
        ) : currentTab === 'reports' ? (
          <ReportsView
            groups={groups}
            allUsers={users}
            expenses={expenses}
            settlements={settlements}
            currentUser={currentUser}
          />
        ) : currentTab === 'architecture' ? (
          <ArchitectureModal />
        ) : null}
      </main>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpenseModal
          groups={groups}
          allUsers={users}
          currentUser={currentUser}
          initialGroupId={addExpenseInitialGroupId}
          onClose={() => setShowAddExpense(false)}
          onSaveExpense={handleSaveExpense}
        />
      )}

      {/* Settle Up Modal */}
      {showSettleUp && (
        <SettleUpModal
          groups={groups}
          allUsers={users}
          currentUser={currentUser}
          initialGroupId={settleUpGroupId}
          initialTargetUserId={settleUpTargetUserId}
          initialAmount={settleUpAmount}
          onClose={() => setShowSettleUp(false)}
          onConfirmSettlement={handleConfirmSettlement}
        />
      )}

      {/* Payment Reminder Modal */}
      {showReminderModal && reminderGroupId && reminderTargetUserId && (
        <PaymentReminderModal
          group={groups.find((g) => g.id === reminderGroupId) || groups[0]}
          fromUser={currentUser}
          toUser={users.find((u) => u.id === reminderTargetUserId) || users[1]}
          amount={reminderAmount}
          onClose={() => setShowReminderModal(false)}
          onSendReminder={handleSendReminder}
        />
      )}

      {/* Create / Join Group Modal */}
      <CreateGroupModal
        isOpen={groupModalState.isOpen}
        mode={groupModalState.mode}
        currentUser={currentUser}
        allUsers={users}
        onClose={() => setGroupModalState({ ...groupModalState, isOpen: false })}
        onCreateGroup={handleCreateGroup}
        onJoinGroup={handleJoinGroup}
      />
    </div>
  );
}
