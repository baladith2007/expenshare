import React, { useState } from 'react';
import { ActivityLog, User, Group } from '../types';
import { Clock, Filter, Receipt, CreditCard, Users, Bell } from 'lucide-react';

interface ActivityViewProps {
  activities: ActivityLog[];
  allUsers: User[];
  groups: Group[];
  onSelectGroup: (groupId: string) => void;
}

export const ActivityView: React.FC<ActivityViewProps> = ({
  activities,
  allUsers,
  groups,
  onSelectGroup,
}) => {
  const [filterType, setFilterType] = useState<string>('all');

  const filteredActivities = activities.filter((act) => {
    if (filterType === 'all') return true;
    return act.actionType === filterType;
  });

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'create_expense':
        return <Receipt className="w-4 h-4 text-[#00d68f]" />;
      case 'settlement':
        return <CreditCard className="w-4 h-4 text-[#818cf8]" />;
      case 'member_joined':
        return <Users className="w-4 h-4 text-[#34d399]" />;
      case 'reminder_sent':
        return <Bell className="w-4 h-4 text-[#f87171]" />;
      default:
        return <Clock className="w-4 h-4 text-[#9ca3af]" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white">Activity Log</h2>
          <p className="text-xs text-[#9ca3af]">Full chronological audit trail across all your groups</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'create_expense', label: 'Expenses' },
            { id: 'settlement', label: 'Settlements' },
            { id: 'reminder_sent', label: 'Reminders' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filterType === f.id
                  ? 'bg-[#00d68f] text-[#0a0c10] font-bold shadow-xs'
                  : 'bg-[#161b26] border border-white/10 text-[#cbd5e1] hover:bg-white/5 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#12161f] rounded-2xl border border-white/10 shadow-lg divide-y divide-white/5 overflow-hidden">
        {filteredActivities.map((act) => {
          const group = groups.find((g) => g.id === act.groupId);
          const user = allUsers.find((u) => u.id === act.userId);

          return (
            <div
              key={act.id}
              onClick={() => onSelectGroup(act.groupId)}
              className="p-4 flex items-start gap-3.5 hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1c2230] border border-white/10 flex items-center justify-center shrink-0">
                {getActionIcon(act.actionType)}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-white">{act.title}</h4>
                  <span className="text-[11px] text-[#9ca3af]">
                    {new Date(act.timestamp).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs text-[#9ca3af] mt-0.5">
                  Group: <strong className="text-[#00d68f]">{group?.name || 'Group'}</strong>
                  {act.details && ` • ${act.details}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
