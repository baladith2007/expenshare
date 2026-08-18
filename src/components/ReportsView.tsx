import React, { useState } from 'react';
import { Group, User, Expense, Settlement } from '../types';
import { formatCurrency } from '../utils/balanceEngine';
import {
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  Download,
  Printer,
  PieChart,
  TrendingUp,
  BarChart3,
  Calendar,
  Filter,
  FileSpreadsheet,
} from 'lucide-react';

interface ReportsViewProps {
  groups: Group[];
  allUsers: User[];
  expenses: Expense[];
  settlements: Settlement[];
  currentUser: User;
}

const CATEGORY_COLORS: Record<string, string> = {
  food_dining: '#00d68f',
  housing_rent: '#6366f1',
  groceries: '#10b981',
  transportation: '#f59e0b',
  travel_flight: '#38bdf8',
  entertainment: '#ec4899',
  utilities: '#8b5cf6',
  shopping: '#34d399',
  healthcare: '#f43f5e',
  other: '#9ca3af',
};

const CATEGORY_LABELS: Record<string, string> = {
  food_dining: 'Food & Dining',
  housing_rent: 'Stay & Housing',
  groceries: 'Groceries',
  transportation: 'Transportation & Gas',
  travel_flight: 'Flights & Travel',
  entertainment: 'Entertainment & Tours',
  utilities: 'Utilities & Bills',
  shopping: 'Shopping',
  healthcare: 'Healthcare',
  other: 'General / Other',
};

export const ReportsView: React.FC<ReportsViewProps> = ({
  groups,
  allUsers,
  expenses,
  settlements,
  currentUser,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');

  const filteredExpenses =
    selectedGroupId === 'all'
      ? expenses
      : expenses.filter((e) => e.groupId === selectedGroupId);

  // 1. Category Breakdown Data
  const categoryMap: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    const rate = e.exchangeRateToGroup || 1;
    const val = e.amount * rate;
    categoryMap[e.category] = (categoryMap[e.category] || 0) + val;
  });

  const categoryData = Object.entries(categoryMap).map(([cat, value]) => ({
    name: CATEGORY_LABELS[cat] || cat,
    value: Math.round(value * 100) / 100,
    color: CATEGORY_COLORS[cat] || '#9ca3af',
  }));

  // 2. Member Spending Bar Chart Data
  const payerMap: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    payerMap[e.paidByUserId] =
      (payerMap[e.paidByUserId] || 0) + e.amount * (e.exchangeRateToGroup || 1);
  });

  const payerData = Object.entries(payerMap).map(([userId, total]) => {
    const u = allUsers.find((user) => user.id === userId);
    return {
      name: userId === currentUser.id ? 'You' : u?.name.split(' ')[0] || 'User',
      amount: Math.round(total * 100) / 100,
    };
  });

  // 3. Spending Trends over time
  const dateMap: Record<string, number> = {};
  filteredExpenses.forEach((e) => {
    const dateStr = e.date || '2026-08-01';
    dateMap[dateStr] = (dateMap[dateStr] || 0) + e.amount * (e.exchangeRateToGroup || 1);
  });

  const trendData = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateStr, total]) => ({
      date: new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      spending: Math.round(total * 100) / 100,
    }));

  const totalExpenseSum = filteredExpenses.reduce(
    (acc, e) => acc + e.amount * (e.exchangeRateToGroup || 1),
    0
  );

  // CSV Export Generator
  const exportToCSV = () => {
    const headers = [
      'Expense ID',
      'Date',
      'Group',
      'Title',
      'Category',
      'Paid By',
      'Amount',
      'Currency',
      'Split Type',
      'Notes',
    ];

    const rows = filteredExpenses.map((exp) => {
      const g = groups.find((grp) => grp.id === exp.groupId);
      const payer = allUsers.find((u) => u.id === exp.paidByUserId);
      return [
        exp.id,
        exp.date,
        `"${(g?.name || '').replace(/"/g, '""')}"`,
        `"${exp.title.replace(/"/g, '""')}"`,
        CATEGORY_LABELS[exp.category] || exp.category,
        `"${(payer?.name || '').replace(/"/g, '""')}"`,
        exp.amount.toFixed(2),
        exp.currency,
        exp.splitType,
        `"${(exp.notes || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `splitwisely_report_${selectedGroupId}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      {/* Header & Export Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">
            Financial Analytics & Reports
          </h2>
          <p className="text-xs text-[#9ca3af]">
            Detailed visual breakdown, category distribution, and exportable financial logs
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Group Filter */}
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            className="bg-[#161b26] border border-white/15 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none shadow-xs cursor-pointer"
          >
            <option value="all" className="bg-[#12161f] text-white">All Groups</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id} className="bg-[#12161f] text-white">
                {g.name}
              </option>
            ))}
          </select>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00d68f] text-[#0a0c10] text-xs font-bold hover:bg-[#00ffaa] transition-all shadow-lg shadow-[#00d68f]/20 active:scale-95 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 stroke-[2.5]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#161b26] border border-white/10 text-[#cbd5e1] text-xs font-semibold hover:bg-white/5 hover:text-white transition-colors shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#12161f] rounded-2xl p-5 border border-white/10 shadow-lg">
          <span className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block">
            Total Group Expenditures
          </span>
          <p className="text-2xl font-bold font-display text-[#00d68f] mt-1 font-numeric">
            {formatCurrency(totalExpenseSum, 'USD')}
          </p>
          <span className="text-[10px] text-[#9ca3af] mt-0.5 block">
            Across {filteredExpenses.length} transactions
          </span>
        </div>

        <div className="bg-[#12161f] rounded-2xl p-5 border border-white/10 shadow-lg">
          <span className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block">
            Completed Settlements
          </span>
          <p className="text-2xl font-bold font-display text-[#818cf8] mt-1 font-numeric">
            {settlements.length}
          </p>
          <span className="text-[10px] text-[#9ca3af] mt-0.5 block">
            {formatCurrency(
              settlements.reduce((acc, s) => acc + s.amount, 0),
              'USD'
            )}{' '}
            total paid off
          </span>
        </div>

        <div className="bg-[#12161f] rounded-2xl p-5 border border-white/10 shadow-lg">
          <span className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block">
            Average Per Expense
          </span>
          <p className="text-2xl font-bold font-display text-white mt-1 font-numeric">
            {formatCurrency(
              filteredExpenses.length > 0 ? totalExpenseSum / filteredExpenses.length : 0,
              'USD'
            )}
          </p>
          <span className="text-[10px] text-[#9ca3af] mt-0.5 block">Per receipt entry</span>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Donut Chart */}
        <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-5 h-5 text-[#00d68f]" />
            <h3 className="text-base font-bold font-display text-white">
              Spending by Category
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val), 'USD')}
                  contentStyle={{
                    backgroundColor: '#161b26',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#00d68f' }}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs mt-2">
            {categoryData.map((cat, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="text-[#9ca3af] truncate">{cat.name}:</span>
                <strong className="text-white ml-auto font-numeric">
                  {formatCurrency(cat.value, 'USD')}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {/* Member Spending Bar Chart */}
        <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-[#00d68f]" />
            <h3 className="text-base font-bold font-display text-white">
              Upfront Spending by Member
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={payerData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val), 'USD')}
                  contentStyle={{
                    backgroundColor: '#161b26',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#00d68f' }}
                />
                <Bar dataKey="amount" fill="#00d68f" radius={[8, 8, 0, 0]} />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-[#9ca3af] text-center mt-2">
            Amount paid out-of-pocket by each member upfront
          </p>
        </div>
      </div>

      {/* Spending Trend Timeline Area Chart */}
      <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-[#00d68f]" />
          <h3 className="text-base font-bold font-display text-white">
            Temporal Spending Trend
          </h3>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d68f" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#00d68f" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={11} />
              <Tooltip
                formatter={(val: any) => formatCurrency(Number(val), 'USD')}
                contentStyle={{
                  backgroundColor: '#161b26',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  fontSize: '12px',
                }}
                itemStyle={{ color: '#00d68f' }}
              />
              <Area
                type="monotone"
                dataKey="spending"
                stroke="#00d68f"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#spendGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
