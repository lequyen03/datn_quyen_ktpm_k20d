import { Sun, Moon, User } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';

// 1. Cập nhật Props để nhận thêm description
interface HeaderProps {
  title: string;
  description?: string;
}

export const Header = ({ title, description }: HeaderProps) => {
  const isDark = useThemeStore((state: any) => state.isDark);
  const toggleTheme = useThemeStore((state: any) => state.toggleTheme);
  const user = useAuthStore((state: any) => state.user);

  return (
    <header className="h-20 flex items-center justify-between px-8 border-b border-slate-200 dark:border-white/5 bg-white/40 dark:bg-slate-900/20 backdrop-blur-md z-10 transition-colors duration-300 shrink-0">

      {/* 2. Nhóm Title và Description lại */}
      <div className="flex flex-col justify-center">
        <h1 className="text-xl font-semibold text-slate-800 dark:text-white/90 truncate">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 hidden sm:block truncate">
            {description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Nút chuyển Theme */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full bg-slate-200/50 hover:bg-slate-300/50 dark:bg-slate-800/50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-amber-400 transition-all"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Thông tin User */}
        <div className="flex items-center gap-3 bg-white/60 dark:bg-slate-800/50 py-1.5 px-3 rounded-full border border-slate-200 dark:border-white/5">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:block">
            Chào, {user?.full_name || 'Admin'}
          </span>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 p-[2px] shrink-0">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};