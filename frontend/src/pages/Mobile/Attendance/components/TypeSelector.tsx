// pages/Mobile/components/TypeSelector.tsx
interface TypeSelectorProps {
  value: 'check-in' | 'check-out';
  onChange: (val: 'check-in' | 'check-out') => void;
}

export const TypeSelector = ({ value, onChange }: TypeSelectorProps) => (
  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl">
    <button 
      onClick={() => onChange('check-in')}
      className={`py-2 rounded-xl text-xs font-bold transition-all ${
        value === 'check-in' 
        ? 'bg-white dark:bg-slate-800 text-cyan-600 shadow-sm' 
        : 'text-slate-400'
      }`}
    >
      VÀO CA
    </button>
    <button 
      onClick={() => onChange('check-out')}
      className={`py-2 rounded-xl text-xs font-bold transition-all ${
        value === 'check-out' 
        ? 'bg-white dark:bg-slate-800 text-rose-600 shadow-sm' 
        : 'text-slate-400'
      }`}
    >
      TAN CA
    </button>
  </div>
);