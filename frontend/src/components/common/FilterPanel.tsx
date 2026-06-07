import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface FilterPanelProps {
  title?: string;
  onClear?: () => void;
  children: React.ReactNode;
}

export const FilterPanel = ({ title = "Bộ lọc tìm kiếm", onClear, children }: FilterPanelProps) => {
  return (
    <GlassCard className="w-full lg:w-72 flex flex-col shrink-0 h-full overflow-y-auto custom-scrollbar p-5">
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-white/10 pb-4">
        <SlidersHorizontal className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
        <h3 className="font-bold text-slate-800 dark:text-white">{title}</h3>
      </div>

      <div className="space-y-6 flex-1">
        {/* Nơi chứa các ô Input/Select của từng trang */}
        {children}
      </div>
      
      {/* Nút Xóa bộ lọc */}
      {onClear && (
        <button 
          onClick={onClear}
          className="w-full mt-6 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white border border-dashed border-slate-300 dark:border-white/20 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
        >
          Xóa bộ lọc
        </button>
      )}
    </GlassCard>
  );
};