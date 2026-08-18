import React, { useState } from 'react';
import { Group, User } from '../types';
import { formatCurrency } from '../utils/balanceEngine';
import {
  X,
  Bell,
  Mail,
  MessageSquare,
  Share2,
  Copy,
  Check,
  Send,
  Sparkles,
} from 'lucide-react';

interface PaymentReminderModalProps {
  group: Group;
  fromUser: User;
  toUser: User;
  amount: number;
  onClose: () => void;
  onSendReminder: (reminderData: any) => void;
}

export const PaymentReminderModal: React.FC<PaymentReminderModalProps> = ({
  group,
  fromUser,
  toUser,
  amount,
  onClose,
  onSendReminder,
}) => {
  const [reminderType, setReminderType] = useState<'email' | 'push' | 'sms' | 'link'>('email');
  const [customMessage, setCustomMessage] = useState(
    `Hey ${toUser.name}! Just a friendly ping to settle up ${formatCurrency(amount, group.currency)} for "${group.name}". Thanks!`
  );
  const [copied, setCopied] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const shareableUrl = `https://splitwisely.app/settle/${group.id}?from=${toUser.id}&to=${fromUser.id}&amt=${amount}`;

  const copyShareableLink = () => {
    navigator.clipboard.writeText(`${customMessage}\nPay here: ${shareableUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    onSendReminder({
      groupId: group.id,
      fromUserId: fromUser.id,
      toUserId: toUser.id,
      amount,
      currency: group.currency,
      reminderType,
      message: customMessage,
    });
    setSentSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-[#0f1218] w-full max-w-lg rounded-2xl shadow-2xl p-6 border border-white/10 space-y-5">
        <div className="flex justify-between items-center pb-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-[#00d68f]">
            <Bell className="w-5 h-5" />
            <h3 className="text-lg font-bold font-display text-white">
              Send Payment Reminder
            </h3>
          </div>
          <button onClick={onClose} className="text-[#9ca3af] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#161b26] rounded-xl border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={toUser.avatarUrl}
              alt={toUser.name}
              className="w-10 h-10 rounded-full object-cover border border-white/10"
            />
            <div>
              <p className="text-sm font-bold text-white">{toUser.name}</p>
              <p className="text-xs text-[#9ca3af]">{toUser.email}</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#9ca3af] block">Owes you</span>
            <span className="text-base font-bold text-[#00d68f] font-numeric">
              {formatCurrency(amount, group.currency)}
            </span>
          </div>
        </div>

        {/* Channels */}
        <div>
          <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-2">
            Notification Channel
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { type: 'email', label: 'Email', icon: Mail },
              { type: 'push', label: 'Push', icon: Bell },
              { type: 'sms', label: 'SMS/WhatsApp', icon: MessageSquare },
              { type: 'link', label: 'Copy Link', icon: Share2 },
            ].map((ch) => {
              const Icon = ch.icon;
              const active = reminderType === ch.type;
              return (
                <button
                  key={ch.type}
                  onClick={() => setReminderType(ch.type as any)}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-[#00d68f] bg-[#00d68f]/15 text-[#00d68f]'
                      : 'border-white/10 bg-[#161b26] text-[#cbd5e1] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span>{ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Preview */}
        <div>
          <label className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
            Custom Reminder Message
          </label>
          <textarea
            rows={3}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full bg-[#161b26] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#00d68f]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={copyShareableLink}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#00d68f] hover:text-[#00ffaa] hover:underline cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied with payment link!' : 'Copy with link'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-2 text-xs font-semibold text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={sentSuccess}
              className="px-5 py-2 text-xs font-bold bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-xl shadow-lg shadow-[#00d68f]/20 flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              {sentSuccess ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" /> Sent!
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 stroke-[2.5]" /> Send Reminder
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
