import React, { useState } from 'react';
import { Group, User, SplitType, ExpenseCategory, ExpenseItem, ExpenseSplit } from '../types';
import { CURRENCY_SYMBOLS, CURRENCY_RATES, formatCurrency } from '../utils/balanceEngine';
import {
  X,
  Receipt,
  Sparkles,
  Camera,
  Upload,
  PieChart,
  DollarSign,
  Percent,
  ListOrdered,
  Plus,
  Trash2,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Repeat,
} from 'lucide-react';

interface AddExpenseModalProps {
  groups: Group[];
  allUsers: User[];
  currentUser: User;
  initialGroupId?: string;
  onClose: () => void;
  onSaveExpense: (expenseData: any) => void;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  groups,
  allUsers,
  currentUser,
  initialGroupId,
  onClose,
  onSaveExpense,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    initialGroupId || groups[0]?.id || ''
  );
  const currentGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(currentGroup?.currency || 'USD');
  const [category, setCategory] = useState<ExpenseCategory>('food_dining');
  const [paidByUserId, setPaidByUserId] = useState<string>(currentUser.id);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [splitType, setSplitType] = useState<SplitType>('equal');

  // Split states
  const memberIds = currentGroup?.members.map((m) => m.userId) || [];
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(memberIds);
  const [percentageShares, setPercentageShares] = useState<Record<string, string>>({});
  const [exactShares, setExactShares] = useState<Record<string, string>>({});

  // Itemized split items
  const [itemizedList, setItemizedList] = useState<ExpenseItem[]>([
    { id: 'item-1', name: 'Main Dishes', price: 0, assignedUserIds: memberIds },
    { id: 'item-2', name: 'Drinks & Beverages', price: 0, assignedUserIds: memberIds },
  ]);

  // Recurring options
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  // AI OCR scanning state
  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  const numAmount = parseFloat(amount) || 0;

  // Toggle member in equal split
  const toggleMemberInEqual = (userId: string) => {
    if (selectedMemberIds.includes(userId)) {
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter((id) => id !== userId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, userId]);
    }
  };

  // Handle AI Receipt Scanner
  const handleSmartReceiptScan = async () => {
    setIsScanning(true);
    setScanMessage('Analyzing receipt with Gemini AI vision parser...');

    try {
      const response = await fetch('/api/expenses/scan-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textNote: title || 'Dinner & drinks at bistro with 3 items',
        }),
      });
      const data = await response.json();

      if (data.success && data.parsed) {
        const p = data.parsed;
        setTitle(p.merchant || 'Market Groceries');
        setAmount(p.totalAmount.toString());
        setCategory(p.category || 'food_dining');
        if (p.date) setDate(p.date);
        setReceiptUrl(
          'https://images.unsplash.com/photo-1554415707-9e4c272ebf04?w=400&auto=format&fit=crop&q=80'
        );

        if (p.lineItems && p.lineItems.length > 0) {
          setSplitType('itemized');
          setItemizedList(
            p.lineItems.map((li: any, idx: number) => ({
              id: `item-${idx + 1}`,
              name: li.name,
              price: li.price,
              assignedUserIds: memberIds,
            }))
          );
        }
        setScanMessage('Receipt extracted successfully!');
        setTimeout(() => setScanMessage(null), 3000);
      }
    } catch (e) {
      console.error(e);
      setScanMessage('Failed to scan receipt. Please enter manually.');
      setTimeout(() => setScanMessage(null), 3000);
    } finally {
      setIsScanning(false);
    }
  };

  // Calculate final splits
  const calculateFinalSplits = (): ExpenseSplit[] => {
    if (splitType === 'equal') {
      const count = selectedMemberIds.length;
      const share = count > 0 ? Math.round((numAmount / count) * 100) / 100 : 0;
      return selectedMemberIds.map((uid, index) => {
        // Adjust for rounding cents on first member
        const finalShare =
          index === 0
            ? Math.round((numAmount - share * (count - 1)) * 100) / 100
            : share;
        return { userId: uid, amount: finalShare };
      });
    }

    if (splitType === 'percentage') {
      return memberIds.map((uid) => {
        const pct = parseFloat(percentageShares[uid] || '0') || 0;
        const share = Math.round(((numAmount * pct) / 100) * 100) / 100;
        return { userId: uid, amount: share, percentage: pct };
      });
    }

    if (splitType === 'exact') {
      return memberIds.map((uid) => {
        const exact = parseFloat(exactShares[uid] || '0') || 0;
        return { userId: uid, amount: exact };
      });
    }

    if (splitType === 'itemized') {
      const userTotals: Record<string, number> = {};
      memberIds.forEach((uid) => (userTotals[uid] = 0));

      itemizedList.forEach((item) => {
        const assignedCount = item.assignedUserIds.length;
        if (assignedCount > 0) {
          const itemShare = item.price / assignedCount;
          item.assignedUserIds.forEach((uid) => {
            userTotals[uid] = (userTotals[uid] || 0) + itemShare;
          });
        }
      });

      return memberIds.map((uid) => ({
        userId: uid,
        amount: Math.round((userTotals[uid] || 0) * 100) / 100,
      }));
    }

    return [];
  };

  // Validation
  const validateAndSubmit = () => {
    if (!title.trim()) {
      alert('Please enter an expense description.');
      return;
    }
    if (numAmount <= 0) {
      alert('Please enter a valid amount greater than 0.');
      return;
    }

    const calculatedSplits = calculateFinalSplits();
    const sumSplits = calculatedSplits.reduce((acc, s) => acc + s.amount, 0);

    if (splitType === 'exact' && Math.abs(sumSplits - numAmount) > 0.05) {
      alert(`The sum of exact splits ($${sumSplits.toFixed(2)}) must equal total ($${numAmount.toFixed(2)})`);
      return;
    }

    if (splitType === 'percentage') {
      const totalPct = memberIds.reduce(
        (acc, uid) => acc + (parseFloat(percentageShares[uid] || '0') || 0),
        0
      );
      if (Math.abs(totalPct - 100) > 0.1) {
        alert(`Percentage shares must sum to 100% (currently ${totalPct.toFixed(1)}%)`);
        return;
      }
    }

    const groupCur = currentGroup?.currency || 'USD';
    const rate = currency === groupCur ? 1.0 : (CURRENCY_RATES[currency] || 1) / (CURRENCY_RATES[groupCur] || 1);

    onSaveExpense({
      groupId: selectedGroupId,
      title: title.trim(),
      amount: numAmount,
      currency,
      exchangeRateToGroup: rate,
      paidByUserId,
      category,
      date,
      notes,
      receiptUrl,
      splitType,
      splits: calculatedSplits,
      items: splitType === 'itemized' ? itemizedList : [],
      isRecurring,
      recurringInterval: isRecurring ? recurringInterval : undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-0 md:p-4 z-50 overflow-y-auto animate-in fade-in">
      <div className="bg-[#0f1218] w-full max-w-3xl min-h-screen md:min-h-0 md:rounded-2xl shadow-2xl flex flex-col my-auto border border-white/10 overflow-hidden">
        {/* Task Header */}
        <header className="sticky top-0 z-20 bg-[#0f1218]/90 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 py-4">
          <button
            onClick={onClose}
            className="p-2 -ml-2 text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-full transition-colors active:scale-95 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-lg font-display text-white">Add Expense</h2>
          <button
            onClick={validateAndSubmit}
            className="text-[#00d68f] hover:text-[#00ffaa] font-bold text-sm px-4 py-2 hover:bg-[#00d68f]/10 rounded-lg transition-colors active:scale-95 cursor-pointer"
          >
            Save
          </button>
        </header>

        {/* Modal Body */}
        <main className="p-6 space-y-6 overflow-y-auto max-h-[80vh]">
          {/* Core Expense Info Card */}
          <section className="bg-[#12161f] border border-white/10 rounded-2xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00d68f] to-[#6366f1]" />

            {/* Group Context Dropdown */}
            <div className="flex items-center justify-center mb-4">
              <div className="inline-flex items-center gap-2 bg-[#1c2230] px-4 py-2 rounded-full border border-white/10 text-xs font-semibold">
                <span className="text-[#9ca3af]">With</span>
                <select
                  value={selectedGroupId}
                  onChange={(e) => {
                    setSelectedGroupId(e.target.value);
                    const grp = groups.find((g) => g.id === e.target.value);
                    if (grp) {
                      setSelectedMemberIds(grp.members.map((m) => m.userId));
                      setCurrency(grp.currency);
                    }
                  }}
                  className="bg-transparent font-bold text-white focus:outline-none cursor-pointer"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id} className="bg-[#12161f] text-white">
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Large Amount Input */}
            <div className="flex flex-col items-center justify-center py-4">
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-3xl font-bold text-[#9ca3af]">
                  {CURRENCY_SYMBOLS[currency] || '$'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-4xl md:text-5xl font-display font-bold text-[#00d68f] bg-transparent border-none focus:ring-0 text-center w-56 placeholder:text-[#334155] focus:outline-none font-numeric"
                  autoFocus
                />
              </div>

              {/* Currency Selector Pill */}
              <div className="flex items-center gap-1.5 mt-2">
                {['USD', 'EUR', 'GBP', 'INR', 'ISK', 'JPY'].map((cur) => (
                  <button
                    key={cur}
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-[#00d68f] text-[#0a0c10]'
                        : 'bg-[#1c2230] text-[#9ca3af] hover:text-white hover:bg-[#283245]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Description & Smart Receipt Button Group */}
            <div className="relative mt-4">
              <input
                type="text"
                placeholder="Description (e.g., Groceries at Whole Foods)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#161b26] text-white border border-white/10 rounded-xl pl-4 pr-14 py-3.5 text-sm font-medium focus:border-[#00d68f] focus:outline-none transition-all placeholder:text-[#64748b]"
              />

              {/* AI Smart Scan Button */}
              <button
                onClick={handleSmartReceiptScan}
                disabled={isScanning}
                className="absolute inset-y-0 right-2 my-auto h-9 w-9 flex items-center justify-center text-[#00d68f] bg-[#00d68f]/15 hover:bg-[#00d68f]/25 border border-[#00d68f]/30 rounded-lg transition-colors active:scale-95 cursor-pointer"
                title="AI Smart Receipt OCR Scanner"
              >
                {isScanning ? (
                  <Sparkles className="w-5 h-5 animate-spin text-[#00d68f]" />
                ) : (
                  <Receipt className="w-5 h-5 text-[#00d68f]" />
                )}
              </button>
            </div>

            {scanMessage && (
              <div className="mt-2 p-2.5 bg-[#064e3b]/30 border border-[#00d68f]/40 rounded-xl text-xs text-[#34d399] flex items-center gap-1.5 animate-in fade-in">
                <Sparkles className="w-3.5 h-3.5 text-[#00d68f]" />
                <span>{scanMessage}</span>
              </div>
            )}

            {/* Category Selector */}
            <div className="mt-4 pt-3 border-t border-white/10">
              <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-2">
                Category
              </label>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  { id: 'food_dining', label: '🍽️ Food' },
                  { id: 'housing_rent', label: '🏠 Stay/Rent' },
                  { id: 'groceries', label: '🛒 Groceries' },
                  { id: 'transportation', label: '⛽ Gas/Travel' },
                  { id: 'entertainment', label: '🎟️ Fun' },
                  { id: 'utilities', label: '⚡ Bills' },
                  { id: 'shopping', label: '🛍️ Shopping' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id as ExpenseCategory)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                      category === cat.id
                        ? 'bg-[#00d68f] text-[#0a0c10] font-bold shadow-xs'
                        : 'bg-[#1c2230] text-[#cbd5e1] hover:bg-[#283245]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Split Logic & Member Allocation Card */}
          <section className="bg-[#12161f] border border-white/10 rounded-2xl shadow-lg overflow-hidden">
            {/* Paid By Selector */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider block">
                  Paid By
                </span>
                <select
                  value={paidByUserId}
                  onChange={(e) => setPaidByUserId(e.target.value)}
                  className="mt-1 font-bold text-sm text-white bg-transparent focus:outline-none cursor-pointer"
                >
                  {memberIds.map((uid) => {
                    const u = allUsers.find((user) => user.id === uid);
                    return (
                      <option key={uid} value={uid} className="bg-[#12161f] text-white">
                        {uid === currentUser.id ? 'You (Elena)' : u?.name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <img
                  src={allUsers.find((u) => u.id === paidByUserId)?.avatarUrl}
                  alt="Payer"
                  className="w-8 h-8 rounded-full object-cover border border-white/20"
                />
              </div>
            </div>

            {/* Split Type Selector Tabs */}
            <div className="p-4 bg-[#161b26] border-b border-white/10">
              <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-2">
                Split Method
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { type: 'equal', label: 'Equally', icon: PieChart },
                  { type: 'percentage', label: 'By %', icon: Percent },
                  { type: 'exact', label: 'Exact $', icon: DollarSign },
                  { type: 'itemized', label: 'Itemized', icon: ListOrdered },
                ].map((st) => {
                  const Icon = st.icon;
                  const active = splitType === st.type;
                  return (
                    <button
                      key={st.type}
                      onClick={() => setSplitType(st.type as SplitType)}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#00d68f] text-[#0a0c10] shadow-xs'
                          : 'bg-[#12161f] border border-white/10 text-[#cbd5e1] hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split Mode Sub-views */}
            <div className="p-6">
              {/* 1. Equal Split View */}
              {splitType === 'equal' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                      Include in Split
                    </span>
                    <span className="text-xs font-bold text-[#00d68f] font-numeric">
                      {selectedMemberIds.length > 0
                        ? `${formatCurrency(numAmount / selectedMemberIds.length, currency)} / person`
                        : '$0.00'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {memberIds.map((uid) => {
                      const u = allUsers.find((user) => user.id === uid);
                      const isChecked = selectedMemberIds.includes(uid);

                      return (
                        <label
                          key={uid}
                          className="flex items-center justify-between p-3 rounded-xl border border-white/10 hover:bg-white/5 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleMemberInEqual(uid)}
                              className="w-4 h-4 text-[#00d68f] rounded border-white/20 bg-[#161b26] focus:ring-[#00d68f]"
                            />
                            <img
                              src={u?.avatarUrl}
                              alt={u?.name}
                              className="w-8 h-8 rounded-full object-cover border border-white/10"
                            />
                            <span className="text-sm font-semibold text-white">
                              {uid === currentUser.id ? 'You' : u?.name}
                            </span>
                          </div>

                          {isChecked && (
                            <span className="text-xs font-bold text-[#00d68f] font-numeric">
                              {formatCurrency(numAmount / selectedMemberIds.length, currency)}
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Percentage Split View */}
              {splitType === 'percentage' && (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider block mb-2">
                    Specify Percentages (Must sum to 100%)
                  </span>

                  <div className="space-y-2">
                    {memberIds.map((uid) => {
                      const u = allUsers.find((user) => user.id === uid);
                      const pct = percentageShares[uid] || '';

                      return (
                        <div
                          key={uid}
                          className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-[#161b26]"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={u?.avatarUrl}
                              alt={u?.name}
                              className="w-8 h-8 rounded-full object-cover border border-white/10"
                            />
                            <span className="text-sm font-semibold text-white">
                              {uid === currentUser.id ? 'You' : u?.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              placeholder="0"
                              value={pct}
                              onChange={(e) =>
                                setPercentageShares({ ...percentageShares, [uid]: e.target.value })
                              }
                              className="w-16 px-2 py-1 text-right text-sm font-bold bg-[#12161f] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#00d68f]"
                            />
                            <span className="text-xs font-bold text-[#9ca3af]">%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Exact Split View */}
              {splitType === 'exact' && (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider block mb-2">
                    Specify Exact Amounts (Must sum to {formatCurrency(numAmount, currency)})
                  </span>

                  <div className="space-y-2">
                    {memberIds.map((uid) => {
                      const u = allUsers.find((user) => user.id === uid);
                      const ex = exactShares[uid] || '';

                      return (
                        <div
                          key={uid}
                          className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-[#161b26]"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={u?.avatarUrl}
                              alt={u?.name}
                              className="w-8 h-8 rounded-full object-cover border border-white/10"
                            />
                            <span className="text-sm font-semibold text-white">
                              {uid === currentUser.id ? 'You' : u?.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#9ca3af]">
                              {CURRENCY_SYMBOLS[currency]}
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={ex}
                              onChange={(e) =>
                                setExactShares({ ...exactShares, [uid]: e.target.value })
                              }
                              className="w-24 px-2 py-1 text-right text-sm font-bold bg-[#12161f] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#00d68f]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. Itemized Split View */}
              {splitType === 'itemized' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-[#9ca3af] uppercase tracking-wider">
                      Receipt Line Items
                    </span>
                    <button
                      onClick={() =>
                        setItemizedList([
                          ...itemizedList,
                          {
                            id: `item-${Date.now()}`,
                            name: `Item ${itemizedList.length + 1}`,
                            price: 0,
                            assignedUserIds: memberIds,
                          },
                        ])
                      }
                      className="text-xs font-bold text-[#00d68f] hover:text-[#00ffaa] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Item
                    </button>
                  </div>

                  <div className="space-y-3">
                    {itemizedList.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl border border-white/10 bg-[#161b26] space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => {
                              const updated = [...itemizedList];
                              updated[idx].name = e.target.value;
                              setItemizedList(updated);
                            }}
                            className="flex-1 bg-[#12161f] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-semibold text-white focus:outline-none focus:border-[#00d68f]"
                            placeholder="Item name"
                          />
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-[#9ca3af]">{CURRENCY_SYMBOLS[currency]}</span>
                            <input
                              type="number"
                              step="0.01"
                              value={item.price || ''}
                              onChange={(e) => {
                                const updated = [...itemizedList];
                                updated[idx].price = parseFloat(e.target.value) || 0;
                                setItemizedList(updated);
                                const total = updated.reduce((acc, it) => acc + (it.price || 0), 0);
                                setAmount(total.toFixed(2));
                              }}
                              className="w-20 bg-[#12161f] border border-white/15 rounded-lg px-2 py-1 text-xs font-bold text-right font-numeric text-[#00d68f] focus:outline-none focus:border-[#00d68f]"
                              placeholder="0.00"
                            />
                          </div>
                          {itemizedList.length > 1 && (
                            <button
                              onClick={() => setItemizedList(itemizedList.filter((_, i) => i !== idx))}
                              className="text-[#f87171] p-1 hover:bg-[#ef4444]/10 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Assigned members pill selector for this item */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] text-[#9ca3af] mr-1">Split by:</span>
                          {memberIds.map((uid) => {
                            const u = allUsers.find((user) => user.id === uid);
                            const isAssigned = item.assignedUserIds.includes(uid);
                            return (
                              <button
                                key={uid}
                                onClick={() => {
                                  const updated = [...itemizedList];
                                  if (isAssigned) {
                                    if (item.assignedUserIds.length > 1) {
                                      updated[idx].assignedUserIds = item.assignedUserIds.filter(
                                        (id) => id !== uid
                                      );
                                    }
                                  } else {
                                    updated[idx].assignedUserIds.push(uid);
                                  }
                                  setItemizedList(updated);
                                }}
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                                  isAssigned
                                    ? 'bg-[#00d68f] text-[#0a0c10] font-bold'
                                    : 'bg-[#12161f] text-[#9ca3af] border border-white/10 hover:text-white'
                                }`}
                              >
                                <span>{uid === currentUser.id ? 'You' : u?.name.split(' ')[0]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Date & Recurring Options Card */}
          <section className="bg-[#12161f] border border-white/10 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                  Expense Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#161b26] border border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-[#00d68f]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ring road gasoline receipt"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#161b26] border border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-[#00d68f] placeholder:text-[#64748b]"
                />
              </div>
            </div>

            {/* Recurring Expense Switch */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="w-4 h-4 text-[#00d68f]" />
                <div>
                  <p className="text-xs font-bold text-white">Recurring Expense</p>
                  <p className="text-[10px] text-[#9ca3af]">Auto-split every month/week (e.g. Rent, Subscriptions)</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isRecurring && (
                  <select
                    value={recurringInterval}
                    onChange={(e: any) => setRecurringInterval(e.target.value)}
                    className="text-xs font-semibold bg-[#161b26] border border-white/15 text-white rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                )}
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="w-4 h-4 text-[#00d68f] rounded border-white/20 bg-[#161b26] focus:ring-[#00d68f] cursor-pointer"
                />
              </div>
            </div>
          </section>
        </main>

        {/* Sticky Bottom Save Action Bar */}
        <footer className="sticky bottom-0 bg-[#0f1218]/95 backdrop-blur-xl border-t border-white/10 p-4 flex items-center justify-between gap-4">
          <div className="text-xs text-[#9ca3af]">
            Total:{' '}
            <strong className="text-sm text-[#00d68f] font-numeric ml-1">
              {formatCurrency(numAmount, currency)}
            </strong>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={validateAndSubmit}
              className="bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#00d68f]/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              Save Expense
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
