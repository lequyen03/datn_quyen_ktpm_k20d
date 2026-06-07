// pages/Employees/components/detail/components/DetailItem.tsx
import React from 'react';

interface DetailItemProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  colorClass?: string;
}

export const DetailItem: React.FC<DetailItemProps> = ({
  icon: Icon,
  label,
  value,
  colorClass = "text-cyan-600 dark:text-cyan-400"
}) => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/5 hover:border-cyan-500/30 transition-all group">
    <div className={`w-9 h-9 flex items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-sm transition-transform group-hover:scale-110 ${colorClass}`}>
      <Icon size={16} />
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] uppercase font-bold text-slate-400">{label}</span>
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{value || '---'}</span>
    </div>
  </div>
);