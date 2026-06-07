import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  message?: string;
  className?: string;
}

export const LoadingOverlay = ({
  message = "Đang tải dữ liệu...",
  className = ""
}: LoadingOverlayProps) => {
  return (
    <div className={`absolute inset-0 z-[100] flex items-center justify-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-[1.5px] transition-all duration-300 ${className}`}>
      <div className="flex flex-col items-center gap-4 p-8 bg-white/80 dark:bg-slate-800/80 rounded-[2.5rem] shadow-2xl border border-white/20 dark:border-white/10">
        <div className="relative">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
          <div className="absolute inset-0 blur-xl bg-cyan-500/20 rounded-full animate-pulse"></div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase animate-pulse">
            {message}
          </span>
          <div className="flex gap-1">
            <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 rounded-full bg-cyan-500 animate-bounce"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
