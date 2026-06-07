import React, { useState, useRef, useEffect } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

interface Props {
  value: string; // YYYY-MM
  onChange: (value: string) => void;
  className?: string;
  label?: string;
}

export const MonthPicker: React.FC<Props> = ({ value, onChange, className, label }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [year, month] = value.split('-').map(Number);
  const [viewYear, setViewYear] = useState(year);

  const months = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
    'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
    'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMonthSelect = (mIdx: number) => {
    const newValue = `${viewYear}-${String(mIdx + 1).padStart(2, '0')}`;
    onChange(newValue);
    setIsOpen(false);
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`} ref={containerRef}>
      {label && <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{label}</label>}

      <div className="relative w-full">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-between text-slate-700 dark:text-white text-sm transition-all hover:border-blue-500/50 shadow-sm group min-h-[40px]"
        >
          <CalendarDays className="absolute left-3.5 w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
          <span className="font-medium">{months[month - 1]} / {year}</span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute z-[100] mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-4 animate-in zoom-in-95 duration-200 origin-top-left backdrop-blur-xl">
            {/* Year Selector */}
            <div className="flex items-center justify-between mb-4 px-1">
              <button
                onClick={() => setViewYear(viewYear - 1)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg text-slate-500 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-bold text-slate-800 dark:text-white">{viewYear}</span>
              <button
                onClick={() => setViewYear(viewYear + 1)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg text-slate-500 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Months Grid */}
            <div className="grid grid-cols-3 gap-1.5">
              {months.map((m, idx) => {
                const isSelected = year === viewYear && month === idx + 1;
                return (
                  <button
                    key={m}
                    onClick={() => handleMonthSelect(idx)}
                    className={`
                      py-2.5 rounded-xl text-[11px] font-bold transition-all
                      ${isSelected
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                        : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-400'
                      }
                    `}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex justify-center">
              <button
                onClick={() => {
                  const now = new Date();
                  setViewYear(now.getFullYear());
                  onChange(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
                  setIsOpen(false);
                }}
                className="text-[10px] font-bold uppercase text-blue-500 hover:text-blue-600 transition-colors"
              >
                Tháng hiện tại
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
