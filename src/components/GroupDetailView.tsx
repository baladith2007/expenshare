import React, { useState } from 'react';
import { Group, User, Expense, Settlement, ActivityLog, BalanceResult } from '../types';
import { formatCurrency } from '../utils/balanceEngine';
import {
  ArrowLeft,
  Settings,
  CreditCard,
  Plus,
  Share2,
  Download,
  Filter,
  Search,
  CheckCircle2,
  Trash2,
  FileText,
  Clock,
  Sparkles,
  Plane,
  Home,
  Utensils,
  Users,
  Bell,
  ChevronDown,
  ChevronUp,
  Receipt,
  QrCode,
  Copy,
  Check,
} from 'lucide-react';

interface GroupDetailViewProps {
  group: Group;
  currentUser: User;
  allUsers: User[];
  expenses: Expense[];
  settlements: Settlement[];
  activities: ActivityLog[];
  balances: BalanceResult;
  onBack: () => void;
  onOpenAddExpense: (groupId: string) => void;
  onOpenSettleUp: (groupId: string, targetUserId?: string, amount?: number) => void;
  onOpenReminder: (groupId: string, targetUserId: string, amount: number) => void;
  onDeleteExpense: (expenseId: string) => void;
  onToggleDebtSimplification: (enabled: boolean) => void;
}

export const GroupDetailView: React.FC<GroupDetailViewProps> = ({
  group,
  currentUser,
  allUsers,
  expenses,
  settlements,
  activities,
  balances,
  onBack,
  onOpenAddExpense,
  onOpenSettleUp,
  onOpenReminder,
  onDeleteExpense,
  onToggleDebtSimplification,
}) => {
  const [activeTab, setActiveTab] = useState<'expenses' | 'balances' | 'activity'>('expenses');
  const [useSimplifiedDebts, setUseSimplifiedDebts] = useState<boolean>(group.simplifyDebtsEnabled);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedExpenseId, setExpandedExpenseId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const groupExpenses = expenses.filter((e) => e.groupId === group.id);
  const groupSettlements = settlements.filter((s) => s.groupId === group.id);
  const groupActivities = activities.filter((a) => a.groupId === group.id);

  const activeDebts = useSimplifiedDebts ? balances.simplifiedDebts : balances.rawDebts;

  const filteredExpenses = groupExpenses.filter((exp) => {
    const matchesCat = selectedCategory === 'all' || exp.category === selectedCategory;
    const matchesSearch =
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.notes && exp.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'food_dining':
        return '🍽️';
      case 'housing_rent':
        return '🏠';
      case 'groceries':
        return '🛒';
      case 'transportation':
        return '⛽';
      case 'travel_flight':
        return '✈️';
      case 'entertainment':
        return '🎟️';
      case 'utilities':
        return '⚡';
      case 'shopping':
        return '🛍️';
      default:
        return '🧾';
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      {/* Top Header with Back Button */}
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-[#cbd5e1] hover:text-[#00d68f] p-2 -ml-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={copyInviteCode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-[#cbd5e1] bg-white/5 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            title="Copy Group Invite Code"
          >
            {copiedCode ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#00d68f]" />
                <span className="text-[#00d68f]">Copied {group.inviteCode}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#9ca3af]" />
                <span>Code: <strong className="text-white">{group.inviteCode}</strong></span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-2 rounded-lg text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            title="Group Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Group Header Card */}
      <section className="flex flex-col items-center justify-center py-8 px-6 bg-[#12161f] rounded-2xl border border-white/10 shadow-xl text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#00d68f] to-transparent pointer-events-none" />

        <div className="relative z-10 w-16 h-16 bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-[#00d68f]/10">
          {group.category === 'trip' ? (
            <Plane className="w-8 h-8 text-[#00d68f]" />
          ) : group.category === 'home' ? (
            <Home className="w-8 h-8 text-[#00d68f]" />
          ) : group.category === 'event' ? (
            <Utensils className="w-8 h-8 text-[#00d68f]" />
          ) : (
            <Users className="w-8 h-8 text-[#00d68f]" />
          )}
        </div>

        <h1 className="relative z-10 text-2xl md:text-3xl font-bold font-display text-white">
          {group.name}
        </h1>

        {group.description && (
          <p className="relative z-10 text-xs text-[#9ca3af] mt-1 max-w-md">{group.description}</p>
        )}

        <p className="relative z-10 text-xs font-semibold text-[#9ca3af] uppercase tracking-wider mt-4">
          Total Group Spending
        </p>

        <div className="relative z-10 text-3xl md:text-4xl font-bold font-display text-[#00d68f] mt-1 font-numeric">
          {formatCurrency(balances.totalGroupSpending, group.currency)}
        </div>

        {/* Settle Up & Add Expense CTAs */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mt-6 w-full max-w-sm">
          <button
            onClick={() => onOpenSettleUp(group.id)}
            className="flex-1 bg-[#00d68f] text-[#0a0c10] hover:bg-[#00ffaa] text-sm font-bold py-3 px-6 rounded-xl shadow-lg shadow-[#00d68f]/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            Settle Up
          </button>

          <button
            onClick={() => onOpenAddExpense(group.id)}
            className="flex-1 bg-[#161b26] text-white hover:bg-[#1c2230] text-sm font-bold py-3 px-6 rounded-xl border border-white/15 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#00d68f] stroke-[3]" />
            Add Expense
          </button>
        </div>
      </section>

      {/* Tabs Switcher: Expenses / Balances / Activity */}
      <div className="flex items-center justify-between border-b border-white/10 pb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'expenses'
                ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Expenses ({groupExpenses.length})
          </button>

          <button
            onClick={() => setActiveTab('balances')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'balances'
                ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Balances & Debts
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30'
                : 'text-[#9ca3af] hover:text-white'
            }`}
          >
            Audit Log ({groupActivities.length})
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* BALANCES & DEBT SIMPLIFICATION VIEW */}
      {/* ========================================================= */}
      {activeTab === 'balances' && (
        <section className="space-y-6">
          {/* Debt Simplification Algorithm Banner */}
          <div className="bg-[#064e3b]/20 border border-[#00d68f]/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00d68f] text-[#0a0c10] flex items-center justify-center shrink-0 font-bold">
                <Sparkles className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#00d68f] font-display">
                  Debt Simplification Engine (Min-Cash-Flow)
                </h4>
                <p className="text-xs text-[#34d399]/90 mt-0.5 max-w-xl">
                  {useSimplifiedDebts
                    ? `Minimizes total payment transfers across members while preserving net math invariants.`
                    : `Showing direct pairwise balance matrix without graph minimization.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#00d68f]">Simplify Debts</span>
              <button
                onClick={() => {
                  const next = !useSimplifiedDebts;
                  setUseSimplifiedDebts(next);
                  onToggleDebtSimplification(next);
                }}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                  useSimplifiedDebts ? 'bg-[#00d68f]' : 'bg-[#334155]'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    useSimplifiedDebts ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Active Debts Cards */}
          <div>
            <h3 className="text-lg font-bold font-display text-white mb-3">
              Who Owes Whom
            </h3>

            {activeDebts.length === 0 ? (
              <div className="bg-[#12161f] rounded-2xl p-8 text-center border border-white/10 shadow-lg">
                <CheckCircle2 className="w-10 h-10 text-[#00d68f] mx-auto mb-2" />
                <h4 className="text-base font-bold text-white">All Settled Up!</h4>
                <p className="text-xs text-[#9ca3af] mt-1">
                  No outstanding debts in this group at the moment.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeDebts.map((debt, idx) => {
                  const fromUser = allUsers.find((u) => u.id === debt.fromUserId);
                  const toUser = allUsers.find((u) => u.id === debt.toUserId);
                  const isYouDebtor = debt.fromUserId === currentUser.id;
                  const isYouCreditor = debt.toUserId === currentUser.id;

                  return (
                    <div
                      key={idx}
                      className={`p-5 rounded-2xl border transition-all shadow-lg flex items-center justify-between ${
                        isYouCreditor
                          ? 'border-[#00d68f]/40 bg-[#064e3b]/25'
                          : isYouDebtor
                          ? 'border-[#ef4444]/40 bg-[#450a0a]/25'
                          : 'border-white/10 bg-[#12161f]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                          <img
                            src={fromUser?.avatarUrl}
                            alt={fromUser?.name}
                            className="w-10 h-10 rounded-full border-2 border-[#12161f] object-cover"
                          />
                          <img
                            src={toUser?.avatarUrl}
                            alt={toUser?.name}
                            className="w-10 h-10 rounded-full border-2 border-[#12161f] object-cover"
                          />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-white">
                            {isYouDebtor
                              ? `You owe ${toUser?.name}`
                              : isYouCreditor
                              ? `${fromUser?.name} owes you`
                              : `${fromUser?.name} owes ${toUser?.name}`}
                          </p>
                          <p className="text-xs text-[#9ca3af]">
                            {isYouCreditor ? 'Awaiting settlement' : isYouDebtor ? 'Pending payment' : 'Group member balance'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-lg font-bold font-numeric ${
                            isYouCreditor
                              ? 'text-[#00d68f]'
                              : isYouDebtor
                              ? 'text-[#f87171]'
                              : 'text-white'
                          }`}
                        >
                          {formatCurrency(debt.amount, group.currency)}
                        </div>

                        <div className="flex items-center justify-end gap-1.5 mt-2">
                          {isYouDebtor && (
                            <button
                              onClick={() => onOpenSettleUp(group.id, debt.toUserId, debt.amount)}
                              className="text-xs font-bold px-3 py-1 bg-[#ef4444] text-white rounded-lg hover:bg-[#dc2626] transition-all active:scale-95 cursor-pointer shadow-xs"
                            >
                              Pay Now
                            </button>
                          )}
                          {isYouCreditor && (
                            <button
                              onClick={() => onOpenReminder(group.id, debt.fromUserId, debt.amount)}
                              className="text-xs font-bold px-3 py-1 bg-[#00d68f] text-[#0a0c10] rounded-lg hover:bg-[#00ffaa] transition-all active:scale-95 flex items-center gap-1 cursor-pointer shadow-xs"
                            >
                              <Bell className="w-3 h-3" />
                              Remind
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Member Spending & Net Balances Table */}
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
            <h4 className="text-base font-bold font-display text-white mb-4">
              Member Balances Breakdown
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[#9ca3af] uppercase tracking-wider font-semibold">
                    <th className="pb-3">Member</th>
                    <th className="pb-3 text-right">Total Paid</th>
                    <th className="pb-3 text-right">Total Share</th>
                    <th className="pb-3 text-right">Net Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {group.members.map((m) => {
                    const memberUser = allUsers.find((u) => u.id === m.userId);
                    const net = balances.netBalances[m.userId] || 0;
                    const paid = balances.totalPaid[m.userId] || 0;
                    const share = balances.totalShare[m.userId] || 0;

                    return (
                      <tr key={m.userId} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 flex items-center gap-2.5">
                          <img
                            src={memberUser?.avatarUrl}
                            alt={memberUser?.name}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <div>
                            <span className="font-semibold text-white">
                              {m.userId === currentUser.id ? `${memberUser?.name} (You)` : memberUser?.name}
                            </span>
                            <span className="ml-2 text-[10px] text-[#9ca3af] bg-white/10 px-1.5 py-0.5 rounded">
                              {m.role}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-numeric text-[#cbd5e1]">
                          {formatCurrency(paid, group.currency)}
                        </td>
                        <td className="py-3 text-right font-numeric text-[#cbd5e1]">
                          {formatCurrency(share, group.currency)}
                        </td>
                        <td
                          className={`py-3 text-right font-bold font-numeric ${
                            net > 0.01 ? 'text-[#00d68f]' : net < -0.01 ? 'text-[#f87171]' : 'text-[#9ca3af]'
                          }`}
                        >
                          {net > 0.01 ? `+${formatCurrency(net, group.currency)}` : formatCurrency(net, group.currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* EXPENSES FEED */}
      {/* ========================================================= */}
      {activeTab === 'expenses' && (
        <section className="space-y-4">
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#12161f] border border-white/10 text-white placeholder-[#9ca3af] rounded-xl focus:outline-none focus:border-[#00d68f]"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1">
              {['all', 'food_dining', 'transportation', 'housing_rent', 'groceries', 'entertainment'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#00d68f] text-[#0a0c10] font-bold'
                      : 'bg-[#12161f] border border-white/10 text-[#cbd5e1] hover:bg-white/5'
                  }`}
                >
                  {cat === 'all'
                    ? 'All'
                    : cat === 'food_dining'
                    ? 'Food'
                    : cat === 'housing_rent'
                    ? 'Stay'
                    : cat === 'transportation'
                    ? 'Gas/Travel'
                    : cat === 'groceries'
                    ? 'Groceries'
                    : 'Fun'}
                </button>
              ))}
            </div>
          </div>

          {/* Expenses List */}
          {filteredExpenses.length === 0 ? (
            <div className="bg-[#12161f] rounded-2xl p-10 text-center border border-white/10 shadow-lg">
              <Receipt className="w-10 h-10 text-[#9ca3af] mx-auto mb-2" />
              <h4 className="text-base font-bold text-white">No expenses found</h4>
              <p className="text-xs text-[#9ca3af] mt-1">
                Try clearing your search filters or click "+ Add Expense"
              </p>
            </div>
          ) : (
            <div className="bg-[#12161f] rounded-2xl border border-white/10 divide-y divide-white/5 shadow-lg overflow-hidden">
              {filteredExpenses.map((exp) => {
                const payer = allUsers.find((u) => u.id === exp.paidByUserId);
                const isExpanded = expandedExpenseId === exp.id;
                const isPaidByYou = exp.paidByUserId === currentUser.id;

                return (
                  <div key={exp.id} className="transition-colors">
                    <div
                      onClick={() => setExpandedExpenseId(isExpanded ? null : exp.id)}
                      className="p-4 md:p-5 flex items-center justify-between hover:bg-white/5 cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-2xl flex items-center justify-center shrink-0">
                          {getCategoryIcon(exp.category)}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm md:text-base font-semibold text-white">
                              {exp.title}
                            </h4>
                            {exp.isRecurring && (
                              <span className="text-[10px] font-bold bg-[#6366f1]/20 text-[#a5b4fc] border border-[#6366f1]/30 px-2 py-0.5 rounded-full">
                                {exp.recurringInterval}
                              </span>
                            )}
                            {exp.splitType === 'itemized' && (
                              <span className="text-[10px] font-bold bg-[#00d68f]/20 text-[#00d68f] border border-[#00d68f]/30 px-2 py-0.5 rounded-full">
                                Itemized
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#9ca3af] mt-0.5">
                            Paid by <strong className="text-white">{isPaidByYou ? 'You' : payer?.name}</strong> • Split ({exp.splits.length} members)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-right">
                        <div>
                          <div className="text-base md:text-lg font-bold font-numeric text-[#00d68f]">
                            {formatCurrency(exp.amount, exp.currency)}
                          </div>
                          <p className="text-[11px] text-[#9ca3af]">
                            {new Date(exp.date).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                        </div>

                        <div className="text-[#9ca3af]">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Split Breakdown & Receipt View */}
                    {isExpanded && (
                      <div className="px-5 py-4 bg-[#161b26] border-t border-white/10 text-xs space-y-4">
                        {exp.notes && (
                          <p className="text-[#cbd5e1] bg-[#12161f] p-3 rounded-xl border border-white/10 italic">
                            "{exp.notes}"
                          </p>
                        )}

                        {/* Itemized Line items if present */}
                        {exp.items && exp.items.length > 0 && (
                          <div>
                            <h5 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2">
                              Itemized Items
                            </h5>
                            <div className="space-y-1 bg-[#12161f] p-3 rounded-xl border border-white/10">
                              {exp.items.map((item) => (
                                <div key={item.id} className="flex justify-between items-center py-1">
                                  <span className="text-white font-medium">{item.name}</span>
                                  <span className="font-numeric font-bold text-[#00d68f]">{formatCurrency(item.price, exp.currency)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Member Split Allocation */}
                        <div>
                          <h5 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2">
                            Member Allocation Breakdown ({exp.splitType} split)
                          </h5>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {exp.splits.map((split) => {
                              const u = allUsers.find((user) => user.id === split.userId);
                              return (
                                <div key={split.userId} className="bg-[#12161f] p-2.5 rounded-xl border border-white/10">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <img src={u?.avatarUrl} alt={u?.name} className="w-4 h-4 rounded-full" />
                                    <span className="font-medium text-white truncate">
                                      {split.userId === currentUser.id ? 'You' : u?.name}
                                    </span>
                                  </div>
                                  <p className="font-numeric font-bold text-[#00d68f]">
                                    {formatCurrency(split.amount, exp.currency)}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Receipt Preview */}
                        {exp.receiptUrl && (
                          <div>
                            <h5 className="font-bold text-white uppercase text-[10px] tracking-wider mb-2">
                              Attached Receipt Photo
                            </h5>
                            <img
                              src={exp.receiptUrl}
                              alt="Receipt"
                              className="w-48 h-32 object-cover rounded-xl border border-white/20 shadow-md"
                            />
                          </div>
                        )}

                        {/* Delete Expense Action */}
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={() => onDeleteExpense(exp.id)}
                            className="text-[#f87171] hover:bg-[#ef4444]/10 px-3 py-1.5 rounded-lg flex items-center gap-1 font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Expense
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ========================================================= */}
      {/* ACTIVITY & AUDIT TRAIL */}
      {/* ========================================================= */}
      {activeTab === 'activity' && (
        <section className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
          <h3 className="text-base font-bold font-display text-white mb-4">
            Group Transaction History & Audit Trail
          </h3>

          <div className="space-y-4">
            {groupActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs border-b border-white/5 pb-3 last:border-0">
                <div className="w-8 h-8 rounded-full bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white">{act.title}</p>
                  {act.details && <p className="text-[#9ca3af] mt-0.5">{act.details}</p>}
                  <p className="text-[10px] text-[#64748b] mt-1">
                    {new Date(act.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Group Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-[#131722] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/15 space-y-4">
            <h3 className="text-lg font-bold font-display text-white">Group Settings</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#9ca3af] block mb-1">Group Name</label>
                <input
                  type="text"
                  disabled
                  value={group.name}
                  className="w-full bg-[#161b26] border border-white/10 text-white rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-semibold text-[#9ca3af] block mb-1">Base Currency</label>
                <input
                  type="text"
                  disabled
                  value={`${group.currency} (Fixed base for calculations)`}
                  className="w-full bg-[#161b26] border border-white/10 text-white rounded-xl p-2.5"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-[#161b26] rounded-xl border border-white/10">
                <div>
                  <p className="font-bold text-white">Simplify Debts</p>
                  <p className="text-[10px] text-[#9ca3af]">Min-cash-flow graph reduction</p>
                </div>
                <button
                  onClick={() => {
                    const next = !useSimplifiedDebts;
                    setUseSimplifiedDebts(next);
                    onToggleDebtSimplification(next);
                  }}
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    useSimplifiedDebts ? 'bg-[#00d68f]' : 'bg-[#334155]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      useSimplifiedDebts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-3 bg-[#161b26] rounded-xl border border-white/10">
                <p className="font-bold text-white">Share Invite Code</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <code className="bg-[#12161f] px-3 py-1.5 rounded-lg border border-white/10 font-mono font-bold text-sm text-[#00d68f] flex-1">
                    {group.inviteCode}
                  </code>
                  <button
                    onClick={copyInviteCode}
                    className="px-3 py-1.5 bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-lg font-bold cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-xl text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
