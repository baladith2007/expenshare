import React, { useState } from 'react';
import { User } from '../types';
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  Zap,
  Receipt,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Globe,
} from 'lucide-react';

interface LoginViewProps {
  allUsers: User[];
  onLoginSuccess: (user: User) => void;
  onRegisterUser: (newUser: User) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  allUsers,
  onLoginSuccess,
  onRegisterUser,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('rbaladith@gmail.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('Elena Vance');
  const [confirmPassword, setConfirmPassword] = useState('password123');
  const [defaultCurrency, setDefaultCurrency] = useState('USD');
  const [paymentHandle, setPaymentHandle] = useState('@elena-vance');
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Handle Email Sign In
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    const inputEmail = email.trim() || allUsers[0]?.email || 'rbaladith@gmail.com';
    const matchingUser = allUsers.find(
      (u) => u.email.toLowerCase() === inputEmail.toLowerCase()
    );

    if (matchingUser) {
      setIsLoading(false);
      onLoginSuccess(matchingUser);
    } else {
      // Automatically create session for new entered email
      const formattedName = inputEmail.split('@')[0].replace(/[._]/g, ' ');
      const capitalizedName = formattedName
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      const autoUser: User = {
        id: `user-${Date.now()}`,
        name: capitalizedName || 'New User',
        email: inputEmail,
        avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
        defaultCurrency: 'USD',
      };
      setIsLoading(false);
      onRegisterUser(autoUser);
      onLoginSuccess(autoUser);
    }
  };

  // Handle Sign Up
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    const userName = name.trim() || 'Elena Vance';
    const userEmail = email.trim() || `user_${Date.now()}@example.com`;

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userName,
      email: userEmail,
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      defaultCurrency,
      venmoHandle: paymentHandle.startsWith('@') ? paymentHandle.slice(1) : paymentHandle || undefined,
      upiId: paymentHandle.includes('@') ? paymentHandle : undefined,
    };

    setIsLoading(false);
    onRegisterUser(newUser);
    onLoginSuccess(newUser);
  };

  // Quick Demo Login
  const handleDemoLogin = (user: User) => {
    onLoginSuccess(user);
  };

  // Social Sign In Simulation
  const handleSocialLogin = (provider: 'Google' | 'Apple' | 'GitHub') => {
    const user = allUsers[0] || {
      id: 'user-1',
      name: 'Elena Vance',
      email: 'rbaladith@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      defaultCurrency: 'USD',
    };
    onLoginSuccess(user);
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] text-[#f3f4f6] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-body">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#00d68f]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#818cf8]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#00d68f] text-[#0a0c10] shadow-xl shadow-[#00d68f]/25 mb-1 font-display font-extrabold text-2xl tracking-tight">
            SW
          </div>
          <h1 className="text-3xl font-bold font-display text-white tracking-tight">
            SplitWisely
          </h1>
          <p className="text-xs text-[#9ca3af] max-w-xs mx-auto">
            Group Expense Splitting, Real-Time Balance Graph & Debt Simplification
          </p>
        </div>

        {/* Feature Pills */}
        <div className="flex items-center justify-center gap-2 flex-wrap text-[11px] text-[#cbd5e1]">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161b26] border border-white/10">
            <Zap className="w-3 h-3 text-[#00d68f]" />
            Min-Cash-Flow Math
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161b26] border border-white/10">
            <Receipt className="w-3 h-3 text-[#818cf8]" />
            Receipt OCR
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161b26] border border-white/10">
            <ShieldCheck className="w-3 h-3 text-[#10b981]" />
            Instant Settle
          </span>
        </div>

        {/* Auth Card */}
        <div className="bg-[#12161f] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative">
          {/* Mode Switcher Tabs */}
          <div className="flex bg-[#0f1218] p-1 rounded-xl border border-white/5 mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-[#00d68f] text-[#0a0c10] shadow-md shadow-[#00d68f]/20'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-[#00d68f] text-[#0a0c10] shadow-md shadow-[#00d68f]/20'
                  : 'text-[#9ca3af] hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Message banner */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-[#450a0a]/60 border border-[#ef4444]/40 text-[#fca5a5] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#ef4444]" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {authMode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9ca3af]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f] transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-[#cbd5e1]">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-xs text-[#00d68f] hover:underline cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9ca3af]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#9ca3af] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#9ca3af] pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-[#161b26] text-[#00d68f] focus:ring-0 focus:ring-offset-0 accent-[#00d68f] cursor-pointer"
                  />
                  <span>Remember this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-[#00d68f] text-[#0a0c10] font-bold text-sm hover:bg-[#00ffaa] transition-all shadow-lg shadow-[#00d68f]/20 flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-[#0a0c10] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onLoginSuccess(allUsers[0])}
                className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-semibold text-xs hover:bg-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00d68f]" />
                <span>Instant Explore (Elena Vance)</span>
              </button>
            </form>
          )}

          {/* SIGN UP FORM */}
          {authMode === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9ca3af]">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9ca3af]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">
                    Confirm Pass
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f] focus:ring-1 focus:ring-[#00d68f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">
                    Currency
                  </label>
                  <select
                    value={defaultCurrency}
                    onChange={(e) => setDefaultCurrency(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#00d68f] cursor-pointer"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#cbd5e1] mb-1">
                    Payment Handle
                  </label>
                  <input
                    type="text"
                    value={paymentHandle}
                    onChange={(e) => setPaymentHandle(e.target.value)}
                    placeholder="@venmo / UPI"
                    className="w-full px-3 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#00d68f]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 rounded-xl bg-[#00d68f] text-[#0a0c10] font-bold text-sm hover:bg-[#00ffaa] transition-all shadow-lg shadow-[#00d68f]/20 flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-[#0a0c10] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Social Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-[#12161f] px-3 text-[#9ca3af]">Or continue with</span>
            </div>
          </div>

          {/* Social Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleSocialLogin('Google')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-white/10 bg-[#161b26] hover:bg-white/5 text-xs text-white font-semibold transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.6 14.8c-.3-.8-.4-1.8-.4-2.8s.1-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('Apple')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-white/10 bg-[#161b26] hover:bg-white/5 text-xs text-white font-semibold transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.87c.6-1.04 1.01-2.47.8-3.87-1.14.05-2.57.77-3.32 1.65-.65.76-1.22 2.22-1.02 3.6 1.28.1 2.62-.64 3.54-1.38z" />
              </svg>
              <span>Apple</span>
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('GitHub')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-white/10 bg-[#161b26] hover:bg-white/5 text-xs text-white font-semibold transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>GitHub</span>
            </button>
          </div>
        </div>

        {/* 1-Click Fast Pass Demo Accounts */}
        <div className="bg-[#12161f]/80 border border-white/10 rounded-2xl p-5 shadow-lg backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00d68f]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>1-Click Demo Profiles</span>
            </div>
            <span className="text-[10px] text-[#9ca3af] bg-white/5 px-2 py-0.5 rounded-md">
              Instant sign in
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {allUsers.slice(0, 4).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleDemoLogin(u)}
                className="flex items-center gap-2.5 p-2 rounded-xl border border-white/10 bg-[#161b26] hover:border-[#00d68f]/50 hover:bg-[#00d68f]/10 transition-all text-left group cursor-pointer"
              >
                <img
                  src={u.avatarUrl}
                  alt={u.name}
                  className="w-8 h-8 rounded-full object-cover border border-white/20 group-hover:border-[#00d68f]"
                />
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-white truncate group-hover:text-[#00d68f]">
                    {u.name}
                  </p>
                  <p className="text-[10px] text-[#9ca3af] truncate">{u.email}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-[#64748b]">
          SplitWisely • Enterprise Group Finance Engine & Debt Graph
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#12161f] border border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-[#00d68f]/20 text-[#00d68f] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Reset your password</h3>
              <p className="text-xs text-[#9ca3af] mt-1">
                Enter your email address and we will send a secure password reset link.
              </p>
            </div>

            {resetSent ? (
              <div className="p-3 rounded-xl bg-[#00d68f]/15 border border-[#00d68f]/30 text-[#00d68f] text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Password reset link sent to your email!</span>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="name@example.com"
                  defaultValue={email}
                  className="w-full px-3.5 py-2.5 bg-[#161b26] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#00d68f]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(true);
                    setTimeout(() => {
                      setShowForgotPassword(false);
                      setResetSent(false);
                    }, 1800);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#00d68f] text-[#0a0c10] font-bold text-xs hover:bg-[#00ffaa] transition-all cursor-pointer"
                >
                  Send Reset Link
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setResetSent(false);
              }}
              className="w-full text-center text-xs text-[#9ca3af] hover:text-white py-1 cursor-pointer"
            >
              Cancel and Return to Sign In
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
