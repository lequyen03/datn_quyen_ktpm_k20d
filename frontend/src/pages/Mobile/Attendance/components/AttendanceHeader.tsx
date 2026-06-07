// pages/Mobile/components/AttendanceHeader.tsx
import { History, Loader2 } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const AttendanceHeader = ({ user }: any) => {

  if (!user) {
    return (
      <div className="flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2">
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-2 w-16 bg-slate-100 dark:bg-slate-800/50 rounded" />
          </div>
        </div>
        <Loader2 className="w-5 h-5 animate-spin text-slate-300" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-slate-200 overflow-hidden border-2 border-white shadow-md">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.full_name}`}
            alt="avatar"
          />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Chào, {user?.full_name}!
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase">
            Mã NV: {user?.code_user}
          </p>
        </div>
      </div>
      <Button variant="ghost" size="sm" className="!p-2 rounded-2xl bg-slate-100 dark:bg-white/5">
        <History size={20} className="text-slate-500" />
      </Button>
    </div>
  );
};