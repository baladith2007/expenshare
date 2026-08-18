import { Expense, Settlement, DebtEdge, BalanceResult } from '../types';

export const CURRENCY_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 1.08,
  GBP: 1.27,
  INR: 0.012,
  JPY: 0.0066,
  CAD: 0.74,
  AUD: 0.65,
  CHF: 1.13,
  ISK: 0.0073, // Icelandic Krona
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  CAD: 'CA$',
  AUD: 'AU$',
  CHF: 'CHF',
  ISK: 'kr',
};

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency + ' ';
  const absAmount = Math.abs(amount);
  const formatted = absAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number {
  if (fromCurrency === toCurrency) return amount;
  const fromRateInUSD = CURRENCY_RATES[fromCurrency] || 1.0;
  const toRateInUSD = CURRENCY_RATES[toCurrency] || 1.0;
  const amountInUSD = amount * fromRateInUSD;
  return amountInUSD / toRateInUSD;
}

/**
 * Calculates net balances, raw pairwise debts, and simplified debts for a group.
 */
export function calculateGroupBalances(
  memberUserIds: string[],
  expenses: Expense[],
  settlements: Settlement[],
  groupCurrency: string = 'USD'
): BalanceResult {
  const netBalances: Record<string, number> = {};
  const totalPaid: Record<string, number> = {};
  const totalShare: Record<string, number> = {};

  // Initialize
  for (const uid of memberUserIds) {
    netBalances[uid] = 0;
    totalPaid[uid] = 0;
    totalShare[uid] = 0;
  }

  let totalGroupSpending = 0;

  // 1. Process Expenses
  // Also track pairwise raw debt matrix: rawMatrix[from][to] = amount from owes to
  const rawMatrix: Record<string, Record<string, number>> = {};
  for (const u1 of memberUserIds) {
    rawMatrix[u1] = {};
    for (const u2 of memberUserIds) {
      rawMatrix[u1][u2] = 0;
    }
  }

  for (const exp of expenses) {
    const rate = exp.exchangeRateToGroup || 1.0;
    const amountInGroup = exp.amount * rate;
    totalGroupSpending += amountInGroup;

    if (netBalances[exp.paidByUserId] !== undefined) {
      netBalances[exp.paidByUserId] += amountInGroup;
      totalPaid[exp.paidByUserId] += amountInGroup;
    }

    for (const split of exp.splits) {
      const splitAmount = split.amount * rate;
      if (netBalances[split.userId] !== undefined) {
        netBalances[split.userId] -= splitAmount;
        totalShare[split.userId] += splitAmount;

        // In raw debts, if someone didn't pay for themselves, they owe the payer
        if (split.userId !== exp.paidByUserId) {
          if (rawMatrix[split.userId] && rawMatrix[split.userId][exp.paidByUserId] !== undefined) {
            rawMatrix[split.userId][exp.paidByUserId] += splitAmount;
          }
        }
      }
    }
  }

  // 2. Process Settlements
  for (const set of settlements) {
    if (set.status !== 'completed') continue;
    const rate = set.currency === groupCurrency ? 1.0 : (CURRENCY_RATES[set.currency] || 1) / (CURRENCY_RATES[groupCurrency] || 1);
    const amountInGroup = set.amount * rate;

    if (netBalances[set.fromUserId] !== undefined) {
      netBalances[set.fromUserId] += amountInGroup;
    }
    if (netBalances[set.toUserId] !== undefined) {
      netBalances[set.toUserId] -= amountInGroup;
    }

    // Direct reduction in raw debts matrix
    if (rawMatrix[set.fromUserId] && rawMatrix[set.fromUserId][set.toUserId] !== undefined) {
      rawMatrix[set.fromUserId][set.toUserId] -= amountInGroup;
    }
  }

  // 3. Compute raw pairwise debts from rawMatrix
  const rawDebts: DebtEdge[] = [];
  const processedPairs = new Set<string>();

  for (const u1 of memberUserIds) {
    for (const u2 of memberUserIds) {
      if (u1 === u2) continue;
      const pairKey = [u1, u2].sort().join(':');
      if (processedPairs.has(pairKey)) continue;
      processedPairs.add(pairKey);

      const u1OwesU2 = rawMatrix[u1]?.[u2] || 0;
      const u2OwesU1 = rawMatrix[u2]?.[u1] || 0;
      const net = u1OwesU2 - u2OwesU1;

      if (net > 0.009) {
        rawDebts.push({
          fromUserId: u1,
          toUserId: u2,
          amount: Math.round(net * 100) / 100,
          currency: groupCurrency,
        });
      } else if (net < -0.009) {
        rawDebts.push({
          fromUserId: u2,
          toUserId: u1,
          amount: Math.round(-net * 100) / 100,
          currency: groupCurrency,
        });
      }
    }
  }

  // 4. Compute Simplified Debts using Min-Cash-Flow Greedy Bipartite Matching
  const simplifiedDebts: DebtEdge[] = simplifyDebts(netBalances, groupCurrency);

  // Round net balances to 2 decimals
  for (const uid of memberUserIds) {
    netBalances[uid] = Math.round(netBalances[uid] * 100) / 100;
    totalPaid[uid] = Math.round(totalPaid[uid] * 100) / 100;
    totalShare[uid] = Math.round(totalShare[uid] * 100) / 100;
  }

  return {
    netBalances,
    totalPaid,
    totalShare,
    rawDebts,
    simplifiedDebts,
    totalGroupSpending: Math.round(totalGroupSpending * 100) / 100,
  };
}

/**
 * Min-Cash-Flow debt simplification algorithm
 */
export function simplifyDebts(
  netBalances: Record<string, number>,
  currency: string = 'USD'
): DebtEdge[] {
  const creditors: { userId: string; amount: number }[] = [];
  const debtors: { userId: string; amount: number }[] = [];

  for (const [userId, balance] of Object.entries(netBalances)) {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded > 0.009) {
      creditors.push({ userId, amount: rounded });
    } else if (rounded < -0.009) {
      debtors.push({ userId, amount: -rounded });
    }
  }

  const simplified: DebtEdge[] = [];

  while (debtors.length > 0 && creditors.length > 0) {
    // Sort creditors descending, debtors descending
    creditors.sort((a, b) => b.amount - a.amount);
    debtors.sort((a, b) => b.amount - a.amount);

    const maxCreditor = creditors[0];
    const maxDebtor = debtors[0];

    const settleAmount = Math.min(maxCreditor.amount, maxDebtor.amount);
    const roundedAmount = Math.round(settleAmount * 100) / 100;

    if (roundedAmount > 0.009) {
      simplified.push({
        fromUserId: maxDebtor.userId,
        toUserId: maxCreditor.userId,
        amount: roundedAmount,
        currency,
      });
    }

    maxCreditor.amount -= settleAmount;
    maxDebtor.amount -= settleAmount;

    if (maxCreditor.amount < 0.009) {
      creditors.shift();
    }
    if (maxDebtor.amount < 0.009) {
      debtors.shift();
    }
  }

  return simplified;
}
