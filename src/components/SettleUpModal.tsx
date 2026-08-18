import React, { useState } from 'react';
import { Group, User, PaymentMethodType } from '../types';
import { formatCurrency } from '../utils/balanceEngine';
import confetti from 'canvas-confetti';
import {
  X,
  CreditCard,
  QrCode,
  CheckCircle2,
  Lock,
  ExternalLink,
  DollarSign,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface SettleUpModalProps {
  groups: Group[];
  allUsers: User[];
  currentUser: User;
  initialGroupId?: string;
  initialTargetUserId?: string;
  initialAmount?: number;
  onClose: () => void;
  onConfirmSettlement: (settlementData: any) => void;
}

export const SettleUpModal: React.FC<SettleUpModalProps> = ({
  groups,
  allUsers,
  currentUser,
  initialGroupId,
  initialTargetUserId,
  initialAmount,
  onClose,
  onConfirmSettlement,
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    initialGroupId || groups[0]?.id || ''
  );
  const currentGroup = groups.find((g) => g.id === selectedGroupId) || groups[0];

  const groupMembers = (currentGroup?.members || [])
    .map((m) => allUsers.find((u) => u.id === m.userId))
    .filter(Boolean)
    .filter((u) => u?.id !== currentUser.id) as User[];

  const [toUserId, setToUserId] = useState<string>(
    initialTargetUserId || groupMembers[0]?.id || 'user-2'
  );
  const recipientUser = allUsers.find((u) => u.id === toUserId) || groupMembers[0];

  const [amount, setAmount] = useState<string>(
    initialAmount ? initialAmount.toFixed(2) : '150.00'
  );
  const [currency, setCurrency] = useState<string>(currentGroup?.currency || 'USD');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('venmo');
  const [referenceNote, setReferenceNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const numAmount = parseFloat(amount) || 0;

  // Deep links for selected payment method
  const getDeepLink = (): string | null => {
    if (!recipientUser) return null;
    if (selectedMethod === 'venmo' && recipientUser.venmoHandle) {
      return `https://venmo.com/${recipientUser.venmoHandle}?txn=pay&amount=${numAmount}&note=SplitWisely%20Settlement`;
    }
    if (selectedMethod === 'paypal' && recipientUser.paypalUsername) {
      return `https://paypal.me/${recipientUser.paypalUsername}/${numAmount}`;
    }
    if (selectedMethod === 'upi' && recipientUser.upiId) {
      return `upi://pay?pa=${recipientUser.upiId}&pn=${encodeURIComponent(recipientUser.name)}&am=${numAmount}&cu=INR&tn=SplitWisely%20Settlement`;
    }
    return null;
  };

  const handlePayAndConfirm = () => {
    if (numAmount <= 0) {
      alert('Please enter a valid settlement amount.');
      return;
    }

    setIsSubmitting(true);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#006948', '#85f8c4', '#4b41e1', '#645efb'],
      });
    } catch (e) {
      // ignore
    }

    // Deep link redirect if appropriate
    const link = getDeepLink();
    if (link && selectedMethod !== 'cash') {
      window.open(link, '_blank');
    }

    setTimeout(() => {
      onConfirmSettlement({
        groupId: selectedGroupId,
        fromUserId: currentUser.id,
        toUserId,
        amount: numAmount,
        currency,
        paymentMethod: selectedMethod,
        referenceNote: referenceNote || `Settled via ${selectedMethod.toUpperCase()}`,
      });
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-0 md:p-4 z-50 overflow-y-auto animate-in fade-in">
      <div className="bg-[#0f1218] w-full max-w-2xl min-h-screen md:min-h-0 md:rounded-2xl shadow-2xl flex flex-col my-auto border border-white/10 overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-[#0f1218]/90 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 py-4">
          <button
            onClick={onClose}
            className="p-2 -ml-2 text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-full transition-colors active:scale-95 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-lg font-display text-[#00d68f]">SplitWisely Settle Up</h2>
          <div className="w-8" />
        </header>

        {/* Modal Body */}
        <main className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[80vh]">
          {/* Header Section */}
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold font-display text-white">
              Settle up with {recipientUser?.name || 'Member'}
            </h1>
            <p className="text-xs text-[#9ca3af] mt-1">
              Group: <strong className="text-white">{currentGroup?.name}</strong>
            </p>

            <div className="mt-4 flex flex-col items-center">
              <span className="text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                Settlement Amount
              </span>
              <div className="flex items-center justify-center gap-1 mt-1">
                <span className="text-3xl font-bold text-[#00d68f] font-display">$</span>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-4xl md:text-5xl font-bold font-display text-[#00d68f] bg-transparent border-none text-center w-48 focus:outline-none font-numeric"
                />
              </div>

              {/* Recipient Switcher if multiple members */}
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-[#9ca3af]">Paying:</span>
                <select
                  value={toUserId}
                  onChange={(e) => setToUserId(e.target.value)}
                  className="bg-[#161b26] border border-white/15 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none cursor-pointer shadow-xs"
                >
                  {groupMembers.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#12161f] text-white">
                      {m.name} ({m.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Payment Methods Grid */}
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg">
            <h3 className="text-sm font-bold font-display text-white mb-4">
              Choose Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Venmo Option */}
              <button
                type="button"
                onClick={() => setSelectedMethod('venmo')}
                className={`p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'venmo'
                    ? 'border-[#00d68f] bg-[#00d68f]/10 ring-1 ring-[#00d68f]'
                    : 'border-white/10 bg-[#161b26] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#008CFF]/20 flex items-center justify-center text-[#38bdf8] font-bold">
                    V
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Venmo</div>
                    <div className="text-[11px] text-[#9ca3af]">
                      {recipientUser?.venmoHandle ? `@${recipientUser.venmoHandle}` : 'Opens app'}
                    </div>
                  </div>
                </div>
                {selectedMethod === 'venmo' && (
                  <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                )}
              </button>

              {/* PayPal Option */}
              <button
                type="button"
                onClick={() => setSelectedMethod('paypal')}
                className={`p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'paypal'
                    ? 'border-[#00d68f] bg-[#00d68f]/10 ring-1 ring-[#00d68f]'
                    : 'border-white/10 bg-[#161b26] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#003087]/30 flex items-center justify-center text-[#60a5fa] font-bold">
                    P
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">PayPal</div>
                    <div className="text-[11px] text-[#9ca3af]">
                      {recipientUser?.paypalUsername ? `paypal.me/${recipientUser.paypalUsername}` : 'Direct Link'}
                    </div>
                  </div>
                </div>
                {selectedMethod === 'paypal' && (
                  <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                )}
              </button>

              {/* UPI Option */}
              <button
                type="button"
                onClick={() => setSelectedMethod('upi')}
                className={`p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'upi'
                    ? 'border-[#00d68f] bg-[#00d68f]/10 ring-1 ring-[#00d68f]'
                    : 'border-white/10 bg-[#161b26] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#f89c1e]/20 flex items-center justify-center text-[#fb923c]">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">UPI / GPay / PhonePe</div>
                    <div className="text-[11px] text-[#9ca3af]">
                      {recipientUser?.upiId || 'Scan & Pay'}
                    </div>
                  </div>
                </div>
                {selectedMethod === 'upi' && (
                  <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                )}
              </button>

              {/* Cash / Manual Transfer Option */}
              <button
                type="button"
                onClick={() => setSelectedMethod('cash')}
                className={`p-4 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  selectedMethod === 'cash'
                    ? 'border-[#00d68f] bg-[#00d68f]/10 ring-1 ring-[#00d68f]'
                    : 'border-white/10 bg-[#161b26] hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#00d68f]/20 flex items-center justify-center text-[#00d68f]">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">Record as Cash</div>
                    <div className="text-[11px] text-[#9ca3af]">Manual cash or wire entry</div>
                  </div>
                </div>
                {selectedMethod === 'cash' && (
                  <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                )}
              </button>
            </div>

            {/* UPI QR Display if UPI selected */}
            {selectedMethod === 'upi' && (
              <div className="mt-4 p-4 bg-[#161b26] rounded-xl border border-white/10 text-center">
                <p className="text-xs font-bold text-white mb-1">
                  UPI Payment Address: {recipientUser?.upiId || 'user@okhdfcbank'}
                </p>
                <p className="text-[11px] text-[#9ca3af]">
                  Scan with Google Pay, Paytm, PhonePe, or BHIM
                </p>
                <div className="w-32 h-32 mx-auto mt-3 bg-white p-2 border border-white/20 rounded-xl shadow-md flex items-center justify-center">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                      `upi://pay?pa=${recipientUser?.upiId || 'test@upi'}&pn=${encodeURIComponent(
                        recipientUser?.name || 'User'
                      )}&am=${numAmount}&cu=INR`
                    )}`}
                    alt="UPI QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Confirmation Summary Section */}
          <div className="bg-[#12161f] rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
            <h3 className="text-sm font-bold font-display text-white pb-2 border-b border-white/10">
              Confirmation Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#9ca3af]">Recipient</span>
                <span className="font-bold text-white">{recipientUser?.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#9ca3af]">Payment Method</span>
                <span className="font-bold text-white uppercase">{selectedMethod}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-white/10">
                <span className="font-semibold text-[#9ca3af]">Total Settlement</span>
                <span className="text-lg font-bold text-[#00d68f] font-numeric">
                  {formatCurrency(numAmount, currency)}
                </span>
              </div>
            </div>

            {/* Optional reference note input */}
            <div>
              <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                Reference / Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Paid via Venmo #TXN84920"
                value={referenceNote}
                onChange={(e) => setReferenceNote(e.target.value)}
                className="w-full bg-[#161b26] text-white border border-white/15 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#00d68f] placeholder:text-[#64748b]"
              />
            </div>

            {/* Pay Now Button */}
            <button
              onClick={handlePayAndConfirm}
              disabled={isSubmitting}
              className="w-full bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-xl py-3.5 text-sm font-bold transition-all active:scale-98 flex items-center justify-center gap-2 shadow-lg shadow-[#00d68f]/20 cursor-pointer"
            >
              <Lock className="w-4 h-4 stroke-[2.5]" />
              <span>{selectedMethod === 'cash' ? 'Record Cash Payment' : 'Pay & Settle Debt'}</span>
            </button>

            <div className="flex items-center justify-center gap-1 text-[11px] text-[#9ca3af]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00d68f]" />
              <span>Balance graph updates instantly upon confirmation</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
