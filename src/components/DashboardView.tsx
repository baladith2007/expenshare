import React from 'react';
import { Group, User, Expense, Settlement } from '../types';
import { formatCurrency } from '../utils/balanceEngine';
import {
  Plane,
  Home,
  Utensils,
  Users,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  ChevronRight,
  CreditCard,
  QrCode,
  Calendar,
} from 'lucide-react';

interface EnrichedGroup extends Group {
  totalGroupSpending: number;
  userNetBalance: number;
  memberCount: number;
}

interface DashboardViewProps {
  groups: EnrichedGroup[];
  allUsers: User[];
  currentUser: User;
  expenses: Expense[];
  settlements: Settlement[];
  onSelectGroup: (groupId: string) => void;
  onOpenAddExpense: (groupId?: string) => void;
  onOpenSettleUp: (groupId?: string) => void;
  onOpenCreateGroup: () => void;
  onOpenJoinGroup: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  groups,
  allUsers,
  currentUser,
  expenses,
  settlements,
  onSelectGroup,
  onOpenAddExpense,
  onOpenSettleUp,
  onOpenCreateGroup,
  onOpenJoinGroup,
}) => {
  // Aggregate net balances
  const totalNetBalance = groups.reduce((acc, g) => acc + (g.userNetBalance || 0), 0);
  const totalYouAreOwed = groups
    .filter((g) => (g.userNetBalance || 0) > 0)
    .reduce((acc, g) => acc + g.userNetBalance, 0);
  const totalYouOwe = groups
    .filter((g) => (g.userNetBalance || 0) < 0)
    .reduce((acc, g) => acc + Math.abs(g.userNetBalance), 0);

  const getGroupIcon = (category: string) => {
    switch (category) {
      case 'trip':
        return <Plane className="w-6 h-6 text-[#00d68f]" />;
      case 'home':
        return <Home className="w-6 h-6 text-[#818cf8]" />;
      case 'event':
        return <Utensils className="w-6 h-6 text-[#f87171]" />;
      default:
        return <Users className="w-6 h-6 text-[#9ca3af]" />;
    }
  };

  const getMemberAvatars = (memberList: { userId: string }[]) => {
    const usersInGroup = memberList
      .map((m) => allUsers.find((u) => u.id === m.userId))
      .filter(Boolean) as User[];

    return (
      <div className="flex items-center -space-x-2">
        {usersInGroup.slice(0, 3).map((u) => (
          <img
            key={u.id}
            src={u.avatarUrl}
            alt={u.name}
            title={u.name}
            className="w-8 h-8 rounded-full border-2 border-[#12161f] object-cover shadow-sm"
          />
        ))}
        {usersInGroup.length > 3 && (
          <div className="w-8 h-8 rounded-full border-2 border-[#12161f] bg-[#1c2230] flex items-center justify-center text-[10px] text-[#cbd5e1] font-semibold">
            +{usersInGroup.length - 3}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 space-y-8 pb-24 md:pb-12">
      {/* Hero Balance Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0f171c] border border-[#00d68f]/30 text-white p-6 md:p-8 shadow-2xl">
        {/* Subtle radial gradient overlay */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#00d68f] via-[#6366f1]/20 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00d68f]/15 border border-[#00d68f]/30 text-[#00d68f] text-xs font-semibold mb-3 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-Time Group Net Balance</span>
            </div>

            <p className="text-xs text-[#9ca3af] font-semibold tracking-wider uppercase">
              Total Ledger Summary
            </p>

            <h2 className="text-2xl md:text-3xl font-display font-semibold mt-1 text-white">
              {totalNetBalance > 0.01
                ? 'You are owed overall'
                : totalNetBalance < -0.01
                ? 'You owe overall'
                : 'You are all settled up!'}
            </h2>

            <p className={`text-4xl md:text-5xl font-display font-bold mt-2 tracking-tight ${
              totalNetBalance > 0.01 ? 'text-[#00d68f]' : totalNetBalance < -0.01 ? 'text-[#f87171]' : 'text-white'
            }`}>
              {totalNetBalance > 0.01 ? '+' : ''}{formatCurrency(totalNetBalance, 'USD')}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-5 text-xs">
              <div className="flex items-center gap-1.5 bg-[#064e3b]/30 border border-[#00d68f]/30 text-[#34d399] px-3.5 py-1.5 rounded-xl backdrop-blur-xs">
                <ArrowDownLeft className="w-4 h-4 text-[#00d68f]" />
                <span>You are owed: <strong className="text-white ml-1">{formatCurrency(totalYouAreOwed, 'USD')}</strong></span>
              </div>
              <div className="flex items-center gap-1.5 bg-[#450a0a]/30 border border-[#ef4444]/30 text-[#fca5a5] px-3.5 py-1.5 rounded-xl backdrop-blur-xs">
                <ArrowUpRight className="w-4 h-4 text-[#f87171]" />
                <span>You owe: <strong className="text-white ml-1">{formatCurrency(totalYouOwe, 'USD')}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Action CTAs */}
          <div className="flex flex-wrap md:flex-col gap-3">
            <button
              onClick={() => onOpenAddExpense()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] px-5 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-[#00d68f]/20 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Add Expense
            </button>
            <button
              onClick={() => onOpenSettleUp()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-[#161b26] hover:bg-[#1c2230] text-white border border-white/15 px-5 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-[#00d68f]" />
              Settle Up
            </button>
          </div>
        </div>
      </section>

      {/* Groups Grid Section */}
      <section>
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-xl font-bold font-display text-white">Your Groups</h3>
            <p className="text-xs text-[#9ca3af]">Active groups with real-time balance calculations</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenCreateGroup}
              className="text-xs font-bold text-[#00d68f] hover:text-[#00ffaa] bg-[#00d68f]/10 border border-[#00d68f]/30 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              + New Group
            </button>
            <button
              onClick={onOpenJoinGroup}
              className="text-xs font-semibold text-[#cbd5e1] hover:text-white bg-white/5 border border-white/10 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Join via Code
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {groups.map((group) => {
            const isOwed = group.userNetBalance > 0.01;
            const owes = group.userNetBalance < -0.01;
            const isSettled = !isOwed && !owes;

            return (
              <div
                key={group.id}
                onClick={() => onSelectGroup(group.id)}
                className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg hover:border-[#00d68f]/40 hover:bg-[#161b26] transition-all duration-200 cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#1c2230] border border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {getGroupIcon(group.category)}
                    </div>

                    {/* Balance Status Badge */}
                    {isOwed && (
                      <span className="bg-[#064e3b]/30 text-[#00d68f] border border-[#00d68f]/40 px-3 py-1 rounded-full text-xs font-bold font-numeric">
                        Owed {formatCurrency(group.userNetBalance, group.currency)}
                      </span>
                    )}
                    {owes && (
                      <span className="bg-[#450a0a]/30 text-[#f87171] border border-[#ef4444]/40 px-3 py-1 rounded-full text-xs font-bold font-numeric">
                        You owe {formatCurrency(Math.abs(group.userNetBalance), group.currency)}
                      </span>
                    )}
                    {isSettled && (
                      <span className="bg-white/5 text-[#9ca3af] border border-white/10 px-3 py-1 rounded-full text-xs font-semibold font-numeric">
                        Settled
                      </span>
                    )}
                  </div>

                  <h4 className="text-lg font-bold font-display text-white group-hover:text-[#00d68f] transition-colors">
                    {group.name}
                  </h4>
                  <p className="text-xs text-[#9ca3af] mt-1 line-clamp-1">
                    {group.description || `${group.members.length} members`}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {getMemberAvatars(group.members)}
                    <span className="text-xs text-[#9ca3af] ml-1">
                      {group.members.length} members
                    </span>
                  </div>

                  <div className="flex items-center text-xs font-bold text-[#00d68f] group-hover:translate-x-0.5 transition-transform">
                    View
                    <ChevronRight className="w-4 h-4 ml-0.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity & Quick Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Quick Highlights Card */}
        <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
          <div className="flex items-center gap-2 text-[#00d68f] mb-3">
            <TrendingUp className="w-5 h-5" />
            <h4 className="font-bold text-sm font-display text-white">Spending Summary</h4>
          </div>
          <p className="text-2xl font-bold font-display text-[#00d68f]">
            {formatCurrency(
              expenses.reduce((acc, e) => acc + e.amount * (e.exchangeRateToGroup || 1), 0),
              'USD'
            )}
          </p>
          <p className="text-xs text-[#9ca3af] mt-1">Total recorded across all groups</p>

          <div className="mt-4 pt-3 border-t border-white/10 space-y-2 text-xs">
            <div className="flex justify-between text-[#cbd5e1]">
              <span>Total Expenses Logged:</span>
              <strong className="text-white">{expenses.length}</strong>
            </div>
            <div className="flex justify-between text-[#cbd5e1]">
              <span>Settlements Completed:</span>
              <strong className="text-[#00d68f]">{settlements.length}</strong>
            </div>
          </div>
        </div>

        {/* Recent Expenses List Card */}
        <div className="md:col-span-2 bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-bold text-sm font-display text-white">Latest Expenses</h4>
            <span className="text-xs text-[#9ca3af]">{expenses.length} entries</span>
          </div>

          <div className="divide-y divide-white/5">
            {expenses.slice(0, 3).map((exp) => {
              const payer = allUsers.find((u) => u.id === exp.paidByUserId);
              const group = groups.find((g) => g.id === exp.groupId);
              const isPayer = exp.paidByUserId === currentUser.id;

              return (
                <div
                  key={exp.id}
                  onClick={() => onSelectGroup(exp.groupId)}
                  className="py-3 flex items-center justify-between hover:bg-white/5 rounded-xl px-2.5 -mx-2.5 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 text-white flex items-center justify-center font-bold text-xs">
                      {exp.category === 'food_dining' ? '🍽️' : exp.category === 'housing_rent' ? '🏠' : exp.category === 'transportation' ? '🚗' : '🧾'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{exp.title}</p>
                      <p className="text-xs text-[#9ca3af]">
                        {group?.name} • Paid by {isPayer ? 'You' : payer?.name}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-bold font-numeric text-[#00d68f]">
                      {formatCurrency(exp.amount, exp.currency)}
                    </p>
                    <p className="text-[11px] text-[#9ca3af]">
                      {new Date(exp.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Floating Action Button (+ Add Expense) */}
      <button
        onClick={() => onOpenAddExpense()}
        className="fixed bottom-20 right-5 md:bottom-8 md:right-8 w-14 h-14 bg-[#00d68f] text-[#0a0c10] rounded-2xl shadow-2xl flex items-center justify-center hover:bg-[#00ffaa] active:scale-95 transition-all z-30 group cursor-pointer"
        title="Add Expense"
      >
        <Plus className="w-7 h-7 stroke-[3] group-hover:rotate-90 transition-transform duration-200" />
      </button>
    </div>
  );
};
