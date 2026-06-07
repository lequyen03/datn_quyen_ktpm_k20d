import React from 'react';
import { Loader2 } from 'lucide-react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  isLoading?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, isLoading }) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation(); // Ngăn sự kiện click lan ra ngoài
        if (!isLoading) onChange();
      }}
      disabled={isLoading}
      className={`
        relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent 
        transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500/20
        ${checked ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-slate-200 dark:bg-white/10'}
        ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      {/* Cái hình tròn chạy qua chạy lại đây bác */}
      <span
        className={`
          pointer-events-none flex items-center justify-center h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 
          transition duration-200 ease-in-out
          ${checked ? 'translate-x-5' : 'translate-x-0'}
        `}
      >
        {isLoading && <Loader2 size={10} className="animate-spin text-emerald-500" />}
      </span>
    </button>
  );
};