import React, { useState } from 'react';
import { User, ActivityLog, PaymentReminder } from '../types';
import {
  Users,
  LayoutDashboard,
  Receipt,
  PieChart,
  Database,
  Bell,
  CheckCircle2,
  X,
  Sparkles,
  ChevronDown,
  LogOut,
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'dashboard' | 'groups' | 'activity' | 'reports' | 'architecture';
  setCurrentTab: (tab: 'dashboard' | 'groups' | 'activity' | 'reports' | 'architecture') => void;
  currentUser: User;
  allUsers: User[];
  onSwitchUser: (userId: string) => void;
  onLogout?: () => void;
  activities: ActivityLog[];
  reminders: PaymentReminder[];
  onOpenCreateGroup: () => void;
  onOpenJoinGroup: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  currentUser,
  allUsers,
  onSwitchUser,
  onLogout,
  activities,
  reminders,
  onOpenCreateGroup,
  onOpenJoinGroup,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const pendingReminders = reminders.filter((r) => r.toUserId === currentUser.id);

  return (
    <>
      {/* Desktop TopAppBar */}
      <header className="hidden md:flex justify-between items-center w-full px-8 py-3.5 z-40 bg-[#0f1218]/90 backdrop-blur-xl border-b border-white/10 sticky top-0">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setCurrentTab('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#00d68f] text-[#0a0c10] flex items-center justify-center shadow-lg shadow-[#00d68f]/20 group-hover:bg-[#00ffaa] transition-all">
              <span className="font-bold text-lg tracking-tight">SW</span>
            </div>
            <div>
              <span className="text-xl font-bold text-white tracking-tight font-display">
                SplitWisely
              </span>
              <span className="hidden lg:inline-block ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#00d68f]/20 text-[#00d68f] border border-[#00d68f]/40 font-bold">
                Pro
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 ml-4">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentTab === 'dashboard'
                  ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 font-semibold'
                  : 'text-[#9ca3af] hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setCurrentTab('groups')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentTab === 'groups'
                  ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 font-semibold'
                  : 'text-[#9ca3af] hover:text-white hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4" />
              Groups
            </button>

            <button
              onClick={() => setCurrentTab('activity')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentTab === 'activity'
                  ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 font-semibold'
                  : 'text-[#9ca3af] hover:text-white hover:bg-white/5'
              }`}
            >
              <Receipt className="w-4 h-4" />
              Activity
            </button>

            <button
              onClick={() => setCurrentTab('reports')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentTab === 'reports'
                  ? 'bg-[#00d68f]/15 text-[#00d68f] border border-[#00d68f]/30 font-semibold'
                  : 'text-[#9ca3af] hover:text-white hover:bg-white/5'
              }`}
            >
              <PieChart className="w-4 h-4" />
              Analytics & Reports
            </button>

            <button
              onClick={() => setCurrentTab('architecture')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                currentTab === 'architecture'
                  ? 'bg-[#6366f1]/20 text-[#a5b4fc] font-semibold border border-[#6366f1]/40'
                  : 'text-[#9ca3af] hover:text-white hover:bg-white/5'
              }`}
            >
              <Database className="w-4 h-4" />
              Schema & Architecture
            </button>
          </nav>
        </div>

        {/* Right side tools */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCreateGroup}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] transition-all shadow-md shadow-[#00d68f]/20 cursor-pointer active:scale-95"
          >
            + Create Group
          </button>
          <button
            onClick={onOpenJoinGroup}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/15 text-[#cbd5e1] hover:text-white hover:bg-white/5 transition-all cursor-pointer"
          >
            Join Code
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full text-[#9ca3af] hover:text-white hover:bg-white/5 transition-colors relative cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {pendingReminders.length > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#ef4444] rounded-full ring-2 ring-[#0f1218]" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#131722] rounded-xl shadow-2xl border border-white/10 p-3 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl">
                <div className="flex justify-between items-center pb-2 border-b border-white/10">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#9ca3af]">
                    Notifications & Reminders
                  </h4>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-[#9ca3af] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-white/5 py-1 text-xs">
                  {pendingReminders.length > 0 ? (
                    pendingReminders.map((rem) => (
                      <div key={rem.id} className="py-2 px-2 bg-[#450a0a]/40 border border-[#ef4444]/30 rounded-lg my-1">
                        <div className="flex items-center gap-1.5 text-[#f87171] font-semibold">
                          <Bell className="w-3.5 h-3.5" />
                          Payment Reminder
                        </div>
                        <p className="mt-1 text-[#f3f4f6]">{rem.message}</p>
                        <p className="mt-0.5 text-[10px] text-[#9ca3af]">
                          {new Date(rem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-center text-[#9ca3af]">
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-[#00d68f]" />
                      No pending payment alerts!
                    </div>
                  )}

                  {activities.slice(0, 3).map((act) => (
                    <div key={act.id} className="py-2 px-1">
                      <p className="font-medium text-[#f3f4f6]">{act.title}</p>
                      <p className="text-[10px] text-[#9ca3af]">
                        {new Date(act.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Active User Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#161b26] border border-white/10 hover:border-[#00d68f]/50 transition-all shadow-xs cursor-pointer"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-6 h-6 rounded-full object-cover border border-white/20"
              />
              <span className="text-xs font-semibold text-[#f3f4f6] max-w-[100px] truncate">
                {currentUser.name}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#9ca3af]" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-[#131722] rounded-xl shadow-2xl border border-white/10 p-2 z-50 backdrop-blur-xl">
                <div className="px-2 py-1.5 border-b border-white/10">
                  <p className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider">
                    Switch Perspective
                  </p>
                  <p className="text-[10px] text-[#64748b]">
                    Test debt calculation from different member views
                  </p>
                </div>
                <div className="py-1 space-y-0.5">
                  {allUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        onSwitchUser(u.id);
                        setShowUserMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                        u.id === currentUser.id
                          ? 'bg-[#00d68f]/15 text-[#00d68f] font-semibold border border-[#00d68f]/30'
                          : 'hover:bg-white/5 text-[#f3f4f6]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span>{u.name}</span>
                      </div>
                      {u.id === currentUser.id && (
                        <span className="text-[10px] text-[#00d68f] font-bold">Active</span>
                      )}
                    </button>
                  ))}
                </div>

                {onLogout && (
                  <div className="pt-1.5 mt-1 border-t border-white/10">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors text-left font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out / Switch Account</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Top Header */}
      <header className="md:hidden flex justify-between items-center w-full px-4 py-3 z-40 bg-[#0f1218]/90 backdrop-blur-xl border-b border-white/10 sticky top-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#00d68f] text-[#0a0c10] flex items-center justify-center font-bold text-sm">
            SW
          </div>
          <span className="text-lg font-bold text-white font-display">SplitWisely</span>
        </div>

        <div className="flex items-center gap-2">
          {/* User selector button */}
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#161b26] border border-white/15 text-xs text-[#f3f4f6]"
          >
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="font-semibold text-[#f3f4f6]">{currentUser.name.split(' ')[0]}</span>
          </button>

          <button
            onClick={() => setCurrentTab('architecture')}
            className="p-1.5 rounded-full text-[#a5b4fc] bg-[#6366f1]/20 border border-[#6366f1]/40"
            title="Database Schema"
          >
            <Database className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile User Switcher Dropdown */}
      {showUserMenu && (
        <div className="md:hidden fixed inset-x-4 top-14 bg-[#131722] rounded-xl shadow-2xl border border-white/15 p-3 z-50 backdrop-blur-xl">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <span className="text-xs font-bold text-[#9ca3af]">Switch Logged-in User</span>
            <button onClick={() => setShowUserMenu(false)} className="text-[#9ca3af]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="py-2 space-y-1">
            {allUsers.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  onSwitchUser(u.id);
                  setShowUserMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left ${
                  u.id === currentUser.id ? 'bg-[#00d68f]/15 text-[#00d68f] font-semibold border border-[#00d68f]/30' : 'text-[#f3f4f6]'
                }`}
              >
                <img src={u.avatarUrl} alt={u.name} className="w-7 h-7 rounded-full object-cover" />
                <div>
                  <p>{u.name}</p>
                  <p className="text-xs text-[#9ca3af]">{u.email}</p>
                </div>
              </button>
            ))}

            {onLogout && (
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 mt-2 pt-2 border-t border-white/10 text-sm text-[#ef4444] font-semibold text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center px-2 py-2 bg-[#0f1218]/95 backdrop-blur-xl border-t border-white/10 shadow-2xl">
        <button
          onClick={() => setCurrentTab('dashboard')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
            currentTab === 'dashboard' ? 'text-[#00d68f] font-bold' : 'text-[#9ca3af]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Dashboard</span>
        </button>

        <button
          onClick={() => setCurrentTab('groups')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
            currentTab === 'groups' ? 'text-[#00d68f] font-bold' : 'text-[#9ca3af]'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Groups</span>
        </button>

        <button
          onClick={() => setCurrentTab('activity')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
            currentTab === 'activity' ? 'text-[#00d68f] font-bold' : 'text-[#9ca3af]'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Activity</span>
        </button>

        <button
          onClick={() => setCurrentTab('reports')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
            currentTab === 'reports' ? 'text-[#00d68f] font-bold' : 'text-[#9ca3af]'
          }`}
        >
          <PieChart className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Reports</span>
        </button>

        <button
          onClick={() => setCurrentTab('architecture')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl transition-all ${
            currentTab === 'architecture' ? 'text-[#a5b4fc] font-bold' : 'text-[#9ca3af]'
          }`}
        >
          <Database className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Schema</span>
        </button>
      </nav>
    </>
  );
};
