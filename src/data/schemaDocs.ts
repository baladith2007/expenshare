export interface SchemaTable {
  tableName: string;
  description: string;
  columns: {
    name: string;
    type: string;
    constraints: string;
    description: string;
  }[];
  indices: string[];
}

export interface ApiEndpointDoc {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  summary: string;
  description: string;
  requestBody?: string;
  responseExample: string;
}

export const POSTGRES_TABLES: SchemaTable[] = [
  {
    tableName: 'users',
    description: 'Registered users with authentication profiles and payment gateway identifiers',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Unique user identifier' },
      { name: 'name', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Full name' },
      { name: 'email', type: 'VARCHAR(255)', constraints: 'UNIQUE NOT NULL', description: 'Email address for auth and notifications' },
      { name: 'avatar_url', type: 'TEXT', constraints: 'NULL', description: 'Profile picture URL or CDN key' },
      { name: 'upi_id', type: 'VARCHAR(100)', constraints: 'NULL', description: 'UPI Virtual Payment Address (e.g. user@okhdfcbank)' },
      { name: 'venmo_handle', type: 'VARCHAR(100)', constraints: 'NULL', description: 'Venmo public handle' },
      { name: 'paypal_username', type: 'VARCHAR(100)', constraints: 'NULL', description: 'PayPal.me user handle' },
      { name: 'phone', type: 'VARCHAR(30)', constraints: 'NULL', description: 'Mobile number for SMS reminders' },
      { name: 'default_currency', type: 'VARCHAR(3)', constraints: "DEFAULT 'USD' NOT NULL", description: 'ISO 4217 Currency Code' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Registration timestamp' },
    ],
    indices: ['CREATE UNIQUE INDEX idx_users_email ON users(email);'],
  },
  {
    tableName: 'groups',
    description: 'Finance groups (trips, housemates, projects, dinner parties)',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Unique group identifier' },
      { name: 'name', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Group title' },
      { name: 'description', type: 'TEXT', constraints: 'NULL', description: 'Optional group context or notes' },
      { name: 'category', type: 'VARCHAR(50)', constraints: "DEFAULT 'trip' NOT NULL", description: 'trip | home | event | couple | project | other' },
      { name: 'currency', type: 'VARCHAR(3)', constraints: "DEFAULT 'USD' NOT NULL", description: 'Base accounting currency for the group' },
      { name: 'invite_code', type: 'VARCHAR(10)', constraints: 'UNIQUE NOT NULL', description: '6-8 alphanumeric shareable invite token' },
      { name: 'created_by', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Group creator' },
      { name: 'simplify_debts', type: 'BOOLEAN', constraints: 'DEFAULT TRUE NOT NULL', description: 'Flag to apply Min-Cash-Flow graph reduction' },
      { name: 'icon', type: 'VARCHAR(50)', constraints: "DEFAULT 'flight'", description: 'Icon identifier for UI rendering' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Creation timestamp' },
    ],
    indices: [
      'CREATE INDEX idx_groups_invite_code ON groups(invite_code);',
      'CREATE INDEX idx_groups_created_by ON groups(created_by);',
    ],
  },
  {
    tableName: 'group_members',
    description: 'Many-to-many relationship linking users to groups with permission roles',
    columns: [
      { name: 'group_id', type: 'UUID', constraints: 'REFERENCES groups(id) ON DELETE CASCADE', description: 'Target group' },
      { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Member user' },
      { name: 'role', type: 'VARCHAR(20)', constraints: "DEFAULT 'member' NOT NULL", description: 'admin | member' },
      { name: 'joined_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Timestamp when user joined group' },
    ],
    indices: [
      'CREATE PRIMARY KEY (group_id, user_id);',
      'CREATE INDEX idx_group_members_user ON group_members(user_id);',
    ],
  },
  {
    tableName: 'expenses',
    description: 'Header records for recorded expenditures',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Unique expense identifier' },
      { name: 'group_id', type: 'UUID', constraints: 'REFERENCES groups(id) ON DELETE CASCADE', description: 'Group owning the expense' },
      { name: 'title', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Expense description (e.g., Groceries at Whole Foods)' },
      { name: 'amount', type: 'NUMERIC(14,2)', constraints: 'NOT NULL CHECK (amount > 0)', description: 'Total expense amount' },
      { name: 'currency', type: 'VARCHAR(3)', constraints: "DEFAULT 'USD' NOT NULL", description: 'Currency in which expense was incurred' },
      { name: 'exchange_rate_to_group', type: 'NUMERIC(10,6)', constraints: 'DEFAULT 1.000000 NOT NULL', description: 'Historical rate conversion' },
      { name: 'paid_by_user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE RESTRICT', description: 'User who paid upfront' },
      { name: 'category', type: 'VARCHAR(50)', constraints: 'NOT NULL', description: 'Expense category' },
      { name: 'split_type', type: 'VARCHAR(20)', constraints: "DEFAULT 'equal' NOT NULL", description: 'equal | percentage | exact | itemized' },
      { name: 'date', type: 'DATE', constraints: 'DEFAULT CURRENT_DATE NOT NULL', description: 'Date expense occurred' },
      { name: 'notes', type: 'TEXT', constraints: 'NULL', description: 'Optional extra commentary' },
      { name: 'receipt_url', type: 'TEXT', constraints: 'NULL', description: 'S3/Cloudinary/Local receipt image URL' },
      { name: 'is_recurring', type: 'BOOLEAN', constraints: 'DEFAULT FALSE NOT NULL', description: 'True if repeating billing' },
      { name: 'recurring_interval', type: 'VARCHAR(20)', constraints: 'NULL', description: 'weekly | monthly | yearly' },
      { name: 'next_recurring_date', type: 'DATE', constraints: 'NULL', description: 'Next scheduled auto-post date' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Record creation timestamp' },
    ],
    indices: [
      'CREATE INDEX idx_expenses_group_date ON expenses(group_id, date DESC);',
      'CREATE INDEX idx_expenses_payer ON expenses(paid_by_user_id);',
    ],
  },
  {
    tableName: 'expense_splits',
    description: 'Detailed allocation per member for an expense',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Split record identifier' },
      { name: 'expense_id', type: 'UUID', constraints: 'REFERENCES expenses(id) ON DELETE CASCADE', description: 'Parent expense' },
      { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Member owing this portion' },
      { name: 'amount', type: 'NUMERIC(14,2)', constraints: 'NOT NULL CHECK (amount >= 0)', description: 'Exact share in expense currency' },
      { name: 'percentage', type: 'NUMERIC(5,2)', constraints: 'NULL', description: 'Percentage share if percentage split' },
    ],
    indices: [
      'CREATE INDEX idx_expense_splits_exp_user ON expense_splits(expense_id, user_id);',
      'CREATE INDEX idx_expense_splits_user ON expense_splits(user_id);',
    ],
  },
  {
    tableName: 'expense_items',
    description: 'Individual line items for itemized receipt split mode',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Line item identifier' },
      { name: 'expense_id', type: 'UUID', constraints: 'REFERENCES expenses(id) ON DELETE CASCADE', description: 'Parent expense' },
      { name: 'name', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Item name (e.g. Margherita Pizza)' },
      { name: 'price', type: 'NUMERIC(14,2)', constraints: 'NOT NULL', description: 'Item cost' },
      { name: 'assigned_user_ids', type: 'UUID[]', constraints: 'NOT NULL', description: 'Array of user IDs sharing this line item' },
    ],
    indices: ['CREATE INDEX idx_expense_items_expense ON expense_items(expense_id);'],
  },
  {
    tableName: 'settlements',
    description: 'Debt payoff transaction log between group members',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Settlement ID' },
      { name: 'group_id', type: 'UUID', constraints: 'REFERENCES groups(id) ON DELETE CASCADE', description: 'Group context' },
      { name: 'from_user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE RESTRICT', description: 'Payer (debtor)' },
      { name: 'to_user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE RESTRICT', description: 'Payee (creditor)' },
      { name: 'amount', type: 'NUMERIC(14,2)', constraints: 'NOT NULL CHECK (amount > 0)', description: 'Settled amount' },
      { name: 'currency', type: 'VARCHAR(3)', constraints: "DEFAULT 'USD' NOT NULL", description: 'Settlement currency' },
      { name: 'payment_method', type: 'VARCHAR(30)', constraints: 'NOT NULL', description: 'upi | venmo | paypal | cash | stripe | bank_transfer' },
      { name: 'reference_note', type: 'TEXT', constraints: 'NULL', description: 'Transaction ID or custom note' },
      { name: 'status', type: 'VARCHAR(20)', constraints: "DEFAULT 'completed' NOT NULL", description: 'completed | pending' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Settlement timestamp' },
    ],
    indices: [
      'CREATE INDEX idx_settlements_group ON settlements(group_id, created_at DESC);',
      'CREATE INDEX idx_settlements_users ON settlements(from_user_id, to_user_id);',
    ],
  },
  {
    tableName: 'payment_reminders',
    description: 'Log of automated and manually triggered notifications',
    columns: [
      { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Reminder record ID' },
      { name: 'group_id', type: 'UUID', constraints: 'REFERENCES groups(id) ON DELETE CASCADE', description: 'Related group' },
      { name: 'from_user_id', type: 'UUID', constraints: 'REFERENCES users(id)', description: 'Creditor requesting settlement' },
      { name: 'to_user_id', type: 'UUID', constraints: 'REFERENCES users(id)', description: 'Debtor recipient' },
      { name: 'amount', type: 'NUMERIC(14,2)', constraints: 'NOT NULL', description: 'Reminder amount' },
      { name: 'currency', type: 'VARCHAR(3)', constraints: 'NOT NULL', description: 'Currency' },
      { name: 'reminder_type', type: 'VARCHAR(20)', constraints: 'NOT NULL', description: 'push | email | sms | link' },
      { name: 'message', type: 'TEXT', constraints: 'NOT NULL', description: 'Notification body' },
      { name: 'status', type: 'VARCHAR(20)', constraints: "DEFAULT 'sent'", description: 'Status' },
      { name: 'timestamp', type: 'TIMESTAMPTZ', constraints: 'DEFAULT NOW()', description: 'Dispatch timestamp' },
    ],
    indices: ['CREATE INDEX idx_reminders_to_user ON payment_reminders(to_user_id);'],
  },
];

export const REDIS_CACHING_STRATEGY = [
  {
    keyPattern: 'group:balances:{groupId}',
    ttl: '300s (invalidated on expense/settlement write)',
    purpose: 'Caches calculated net balances, raw pairwise matrix, and simplified min-cash-flow graph.',
  },
  {
    keyPattern: 'user:groups:{userId}',
    ttl: '600s',
    purpose: 'Caches user group list and aggregated total net owed/owing values across all groups.',
  },
  {
    keyPattern: 'exchange_rates:latest',
    ttl: '3600s (1 hour)',
    purpose: 'Caches live FX currency exchange rates for real-time trip conversions.',
  },
];

export const API_ENDPOINTS: ApiEndpointDoc[] = [
  {
    method: 'GET',
    path: '/api/groups',
    summary: 'List user groups with net balances',
    description: 'Retrieves all groups the authenticated user belongs to, with member counts and computed balance summary.',
    responseExample: JSON.stringify({
      groups: [
        {
          id: 'group-1',
          name: 'Trip to Iceland',
          category: 'trip',
          currency: 'USD',
          membersCount: 4,
          userNetBalance: 150.0,
          totalGroupSpending: 1250.0,
        },
      ],
    }, null, 2),
  },
  {
    method: 'POST',
    path: '/api/groups',
    summary: 'Create a new expense group',
    description: 'Initializes a new group with default currency, category, and assigns the creator as admin with a unique invite code.',
    requestBody: JSON.stringify({
      name: 'Weekend Cabin Trip',
      category: 'trip',
      currency: 'USD',
      simplifyDebtsEnabled: true,
      initialMemberEmails: ['alex@example.com', 'bob@example.com'],
    }, null, 2),
    responseExample: JSON.stringify({
      id: 'group-123',
      name: 'Weekend Cabin Trip',
      inviteCode: 'CABIN7',
      currency: 'USD',
    }, null, 2),
  },
  {
    method: 'GET',
    path: '/api/groups/:groupId',
    summary: 'Get group details, members, and real-time balances',
    description: 'Calculates the complete balance sheet, min-cash-flow simplified debts, and active expenses.',
    responseExample: JSON.stringify({
      group: { id: 'group-1', name: 'Trip to Iceland' },
      balances: {
        totalGroupSpending: 1250.0,
        netBalances: { 'user-1': 150.0, 'user-2': -150.0, 'user-3': 0.0 },
        simplifiedDebts: [{ fromUserId: 'user-2', toUserId: 'user-1', amount: 150.0 }],
      },
    }, null, 2),
  },
  {
    method: 'POST',
    path: '/api/groups/:groupId/expenses',
    summary: 'Log a new expense with custom split engine',
    description: 'Creates an expense with equal, percentage, exact, or itemized allocations, optional receipt upload and recurring schedule.',
    requestBody: JSON.stringify({
      title: 'Airbnb Reykjavik',
      amount: 450.0,
      currency: 'USD',
      paidByUserId: 'user-3',
      category: 'housing_rent',
      date: '2026-08-15',
      splitType: 'equal',
      splits: [
        { userId: 'user-1', amount: 112.5 },
        { userId: 'user-2', amount: 112.5 },
        { userId: 'user-3', amount: 112.5 },
        { userId: 'user-4', amount: 112.5 },
      ],
    }, null, 2),
    responseExample: JSON.stringify({
      id: 'exp-99',
      status: 'created',
      balancesUpdated: true,
    }, null, 2),
  },
  {
    method: 'POST',
    path: '/api/settlements',
    summary: 'Record debt settlement / Settle up',
    description: 'Records a debt repayment (via UPI, Venmo, PayPal, Cash, etc.) and updates net balance graphs.',
    requestBody: JSON.stringify({
      groupId: 'group-1',
      fromUserId: 'user-2',
      toUserId: 'user-1',
      amount: 150.0,
      currency: 'USD',
      paymentMethod: 'venmo',
      referenceNote: 'Paid via Venmo #VN84920',
    }, null, 2),
    responseExample: JSON.stringify({
      id: 'set-101',
      status: 'completed',
      message: 'Debt settled successfully',
    }, null, 2),
  },
  {
    method: 'POST',
    path: '/api/reminders',
    summary: 'Dispatch automated payment reminder',
    description: 'Triggers push notification, email, or generates pre-formatted SMS/WhatsApp payment reminder deep link with payment shortcuts.',
    requestBody: JSON.stringify({
      groupId: 'group-1',
      fromUserId: 'user-1',
      toUserId: 'user-2',
      amount: 150.0,
      currency: 'USD',
      reminderType: 'email',
    }, null, 2),
    responseExample: JSON.stringify({
      success: true,
      messageId: 'rem-502',
      shareUrl: 'https://splitwisely.app/settle/group-1?from=user-2&to=user-1',
    }, null, 2),
  },
  {
    method: 'POST',
    path: '/api/expenses/scan-receipt',
    summary: 'Smart AI Receipt & OCR Parser',
    description: 'Analyzes receipt image with Gemini API to automatically extract merchant, amount, category, date, and line items.',
    requestBody: JSON.stringify({
      imageSource: 'data:image/jpeg;base64,...',
      receiptText: 'Optional raw OCR text',
    }, null, 2),
    responseExample: JSON.stringify({
      merchant: 'Whole Foods Market',
      totalAmount: 84.50,
      currency: 'USD',
      category: 'groceries',
      date: '2026-08-16',
      lineItems: [
        { name: 'Organic Avocados', price: 6.99 },
        { name: 'Sourdough Bread', price: 5.49 },
      ],
    }, null, 2),
  },
  {
    method: 'GET',
    path: '/api/groups/:groupId/export',
    summary: 'Export Group Financial Report (CSV / JSON)',
    description: 'Generates exportable audit trail with all expenses, individual split shares, settlements, and category aggregates.',
    responseExample: 'CSV Stream or JSON payload with summary metrics',
  },
];
