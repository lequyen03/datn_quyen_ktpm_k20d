import React from 'react';
import { Bot } from 'lucide-react';

export const ChatHeader: React.FC = () => {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 p-4 md:p-5 flex items-center gap-4 shrink-0 z-10">
      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
        <Bot className="w-6 h-6 text-white" />
      </div>
      <div>
        <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-700 to-blue-700 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
          AI Admin Copilot
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Đã kết nối Database Hệ thống
        </p>
      </div>
    </div>
  );
};