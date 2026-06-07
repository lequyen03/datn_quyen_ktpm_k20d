import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Shield, Eye, EyeOff, ChevronRight } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { login, isLoading } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(username, password);
  };

  const ringClass = (field: string) =>
    focusedField === field
      ? 'ring-2 ring-cyan-500/40 shadow-lg shadow-cyan-500/10'
      : 'ring-1 ring-slate-200 dark:ring-white/10';

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-white dark:bg-slate-950 px-8 sm:px-12 relative overflow-hidden">

      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-cyan-500/5 blur-[80px]" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/5 blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm" style={{ animation: 'formFadeIn 0.6s ease-out both' }}>

        {/* Mobile-only logo */}
        <div className="flex lg:hidden items-center gap-2.5 mb-10 justify-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800 dark:text-white">HRM Portal</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-1.5">
            Chào mừng trở lại 👋
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Đăng nhập để tiếp tục vào hệ thống nội bộ
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Username */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">
              Tài khoản
            </label>
            <div className={`relative rounded-2xl transition-all duration-200 ${ringClass('username')}`}>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setFocusedField('username')}
                onBlur={() => setFocusedField(null)}
                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-900/80 px-4 py-3.5 text-sm font-medium text-slate-800 dark:text-white placeholder-slate-400 outline-none transition-colors"
                placeholder="Nhập tên đăng nhập..."
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">
              Mật khẩu
            </label>
            <div className={`relative rounded-2xl transition-all duration-200 ${ringClass('password')}`}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-900/80 px-4 py-3.5 pr-12 text-sm font-medium text-slate-800 dark:text-white placeholder-slate-400 outline-none transition-colors"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
                tabIndex={-1}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={isLoading || !username || !password}
            className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {/* Shine */}
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Đang xác thực...
                </>
              ) : (
                <>
                  Đăng nhập
                  <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </span>
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-600">
          <Shield className="w-3.5 h-3.5" />
          <span>Kết nối được mã hoá & bảo mật</span>
        </div>
        <p className="mt-4 text-center text-[10px] text-slate-300 dark:text-slate-700 font-medium">
          HRM Portal v2.0 · © {new Date().getFullYear()}
        </p>
      </div>

      <style>{`
        @keyframes formFadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
