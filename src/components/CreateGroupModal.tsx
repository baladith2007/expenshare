import React, { useState } from 'react';
import { User, GroupCategory } from '../types';
import {
  X,
  Users,
  Plane,
  Home,
  Utensils,
  Briefcase,
  Heart,
  Plus,
  Key,
  CheckCircle2,
} from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  mode: 'create' | 'join';
  currentUser: User;
  allUsers: User[];
  onClose: () => void;
  onCreateGroup: (groupData: any) => void;
  onJoinGroup: (inviteCode: string) => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  isOpen,
  mode,
  currentUser,
  allUsers,
  onClose,
  onCreateGroup,
  onJoinGroup,
}) => {
  const [currentMode, setCurrentMode] = useState<'create' | 'join'>(mode);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GroupCategory>('trip');
  const [currency, setCurrency] = useState('USD');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([currentUser.id]);
  const [inviteCode, setInviteCode] = useState('');

  if (!isOpen) return null;

  const toggleMember = (uid: string) => {
    if (uid === currentUser.id) return;
    if (selectedMemberIds.includes(uid)) {
      setSelectedMemberIds(selectedMemberIds.filter((id) => id !== uid));
    } else {
      setSelectedMemberIds([...selectedMemberIds, uid]);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter a group name.');
      return;
    }
    onCreateGroup({
      name: name.trim(),
      description: description.trim(),
      category,
      currency,
      memberUserIds: selectedMemberIds,
    });
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      alert('Please enter an invite code.');
      return;
    }
    onJoinGroup(inviteCode.trim());
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-[#0f1218] w-full max-w-lg rounded-2xl shadow-2xl p-6 border border-white/10 space-y-5">
        {/* Header with mode switcher */}
        <div className="flex justify-between items-center pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentMode('create')}
              className={`text-sm font-bold pb-1 border-b-2 transition-all cursor-pointer ${
                currentMode === 'create'
                  ? 'border-[#00d68f] text-[#00d68f]'
                  : 'border-transparent text-[#9ca3af] hover:text-white'
              }`}
            >
              Create New Group
            </button>
            <button
              onClick={() => setCurrentMode('join')}
              className={`text-sm font-bold pb-1 border-b-2 transition-all cursor-pointer ${
                currentMode === 'join'
                  ? 'border-[#00d68f] text-[#00d68f]'
                  : 'border-transparent text-[#9ca3af] hover:text-white'
              }`}
            >
              Join via Code
            </button>
          </div>
          <button onClick={onClose} className="text-[#9ca3af] hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Create Group Form */}
        {currentMode === 'create' && (
          <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                Group Name
              </label>
              <input
                type="text"
                placeholder="e.g. Weekend Cabin Trip, London Flatmates"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#161b26] border border-white/10 rounded-xl p-3 text-sm font-semibold text-white placeholder:text-gray-500 focus:outline-none focus:border-[#00d68f]"
                autoFocus
              />
            </div>

            {/* Category Selector */}
            <div>
              <label className="font-bold text-[#9ca3af] uppercase tracking-wider block mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { cat: 'trip', label: 'Trip', icon: Plane },
                  { cat: 'home', label: 'Home / Roommates', icon: Home },
                  { cat: 'event', label: 'Dinner / Event', icon: Utensils },
                  { cat: 'couple', label: 'Couple', icon: Heart },
                  { cat: 'project', label: 'Project', icon: Briefcase },
                  { cat: 'other', label: 'Other', icon: Users },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = category === item.cat;
                  return (
                    <button
                      type="button"
                      key={item.cat}
                      onClick={() => setCategory(item.cat as GroupCategory)}
                      className={`flex items-center gap-1.5 p-2 rounded-xl border font-semibold transition-all cursor-pointer ${
                        active
                          ? 'border-[#00d68f] bg-[#00d68f]/15 text-[#00d68f]'
                          : 'border-white/10 bg-[#161b26] text-[#cbd5e1] hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Base Currency & Description */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                  Accounting Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-[#161b26] border border-white/10 rounded-xl p-2.5 font-bold text-white focus:outline-none cursor-pointer"
                >
                  <option value="USD" className="bg-[#12161f]">USD ($)</option>
                  <option value="EUR" className="bg-[#12161f]">EUR (€)</option>
                  <option value="GBP" className="bg-[#12161f]">GBP (£)</option>
                  <option value="INR" className="bg-[#12161f]">INR (₹)</option>
                  <option value="ISK" className="bg-[#12161f]">ISK (kr)</option>
                  <option value="JPY" className="bg-[#12161f]">JPY (¥)</option>
                  <option value="CAD" className="bg-[#12161f]">CAD (CA$)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#9ca3af] uppercase tracking-wider block mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Summer getaway"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#161b26] border border-white/10 rounded-xl p-2.5 font-medium text-white placeholder:text-gray-500 focus:outline-none focus:border-[#00d68f]"
                />
              </div>
            </div>

            {/* Members Selector */}
            <div>
              <label className="font-bold text-[#9ca3af] uppercase tracking-wider block mb-1.5">
                Add Members from Contacts
              </label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                {allUsers.map((u) => {
                  const isChecked = selectedMemberIds.includes(u.id);
                  const isCreator = u.id === currentUser.id;

                  return (
                    <label
                      key={u.id}
                      className={`flex items-center justify-between p-2 rounded-xl border transition-colors cursor-pointer ${
                        isChecked
                          ? 'border-[#00d68f]/50 bg-[#00d68f]/10'
                          : 'border-white/10 bg-[#161b26] hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isCreator}
                          onChange={() => toggleMember(u.id)}
                          className="w-3.5 h-3.5 accent-[#00d68f] rounded border-white/20"
                        />
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-6 h-6 rounded-full object-cover border border-white/10"
                        />
                        <span className="font-semibold text-white">
                          {isCreator ? `${u.name} (You)` : u.name}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#9ca3af]">{u.email}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-xl shadow-lg shadow-[#00d68f]/20 active:scale-95 transition-all cursor-pointer"
              >
                Create Group
              </button>
            </div>
          </form>
        )}

        {/* 2. Join via Code Form */}
        {currentMode === 'join' && (
          <form onSubmit={handleJoinSubmit} className="space-y-4 text-xs">
            <div className="p-4 bg-[#161b26] rounded-xl border border-white/10 text-center">
              <Key className="w-8 h-8 text-[#00d68f] mx-auto mb-2" />
              <h4 className="font-bold text-sm text-white">Enter Group Invite Code</h4>
              <p className="text-[#9ca3af] mt-1 text-[11px]">
                Ask your group admin for the 6-character code (e.g. <code>ICE2026</code>, <code>ROOM402</code>, <code>DINNER7</code>)
              </p>
            </div>

            <div>
              <input
                type="text"
                placeholder="INVITE CODE (e.g. ICE2026)"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="w-full bg-[#161b26] border-2 border-[#00d68f]/40 rounded-xl p-3 text-center text-lg font-mono font-bold tracking-widest text-[#00d68f] uppercase focus:outline-none focus:border-[#00d68f] placeholder:text-gray-600"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#9ca3af] hover:text-white hover:bg-white/5 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold bg-[#00d68f] hover:bg-[#00ffaa] text-[#0a0c10] rounded-xl shadow-lg shadow-[#00d68f]/20 active:scale-95 transition-all cursor-pointer"
              >
                Join Group
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
