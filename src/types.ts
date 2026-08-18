export type Role = 'admin' | 'member';

export type SplitType = 'equal' | 'percentage' | 'exact' | 'itemized';

export type ExpenseCategory =
  | 'food_dining'
  | 'housing_rent'
  | 'groceries'
  | 'transportation'
  | 'travel_flight'
  | 'entertainment'
  | 'utilities'
  | 'shopping'
  | 'healthcare'
  | 'other';

export type GroupCategory = 'trip' | 'home' | 'event' | 'couple' | 'project' | 'other';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  upiId?: string;
  venmoHandle?: string;
  paypalUsername?: string;
  phone?: string;
  defaultCurrency: string;
}

export interface GroupMember {
  userId: string;
  role: Role;
  joinedAt: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  category: GroupCategory;
  currency: string;
  inviteCode: string;
  createdBy: string;
  members: GroupMember[];
  simplifyDebtsEnabled: boolean;
  createdAt: string;
  icon?: string;
}

export interface ExpenseItem {
  id: string;
  name: string;
  price: number;
  assignedUserIds: string[];
}

export interface ExpenseSplit {
  userId: string;
  amount: number;
  percentage?: number;
  itemsAssigned?: string[];
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  currency: string;
  exchangeRateToGroup: number; // For multi-currency
  paidByUserId: string;
  category: ExpenseCategory;
  date: string;
  notes?: string;
  receiptUrl?: string;
  splitType: SplitType;
  splits: ExpenseSplit[];
  items?: ExpenseItem[];
  isRecurring?: boolean;
  recurringInterval?: 'weekly' | 'monthly' | 'yearly';
  nextRecurringDate?: string;
  createdAt: string;
}

export type PaymentMethodType = 'upi' | 'venmo' | 'paypal' | 'cash' | 'stripe' | 'bank_transfer';

export interface Settlement {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethodType;
  referenceNote?: string;
  status: 'completed' | 'pending';
  proofUrl?: string;
  createdAt: string;
}

export interface DebtEdge {
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency?: string;
}

export interface BalanceResult {
  netBalances: Record<string, number>; // positive = user is owed, negative = user owes
  totalPaid: Record<string, number>;
  totalShare: Record<string, number>;
  rawDebts: DebtEdge[];
  simplifiedDebts: DebtEdge[];
  totalGroupSpending: number;
}

export interface ActivityLog {
  id: string;
  groupId: string;
  userId: string;
  actionType: 'create_expense' | 'update_expense' | 'delete_expense' | 'settlement' | 'member_joined' | 'reminder_sent';
  title: string;
  details?: string;
  timestamp: string;
}

export interface PaymentReminder {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  reminderType: 'push' | 'email' | 'sms' | 'link';
  status: 'sent';
  message: string;
  timestamp: string;
}
