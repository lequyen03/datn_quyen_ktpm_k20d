import React, { useState, useRef, useEffect } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);

interface Props {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  onChange: (start: string, end: string) => void;
  label?: string;
  className?: string;
}

export const DateRangePicker: React.FC<Props> = ({ startDate, endDate, onChange, label, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(dayjs(startDate || undefined));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const daysInMonth = viewDate.daysInMonth();
  const firstDayOfMonth = viewDate.startOf('month').day();
  const prevMonthDays = viewDate.subtract(1, 'month').daysInMonth();

  const handleDateClick = (dateStr: string) => {
    if (!startDate || (startDate && endDate)) {
      onChange(dateStr, '');
    } else {
      if (dayjs(dateStr).isBefore(dayjs(startDate))) {
        onChange(dateStr, '');
      } else {
        onChange(startDate, dateStr);
        setIsOpen(false);
      }
    }
  };

  const renderDays = () => {
    const days = [];
    // Previous month days
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push(
        <div key={`prev-${i}`} className="h-9 w-9 flex items-center justify-center text-slate-300 dark:text-slate-600 text-xs">
          {prevMonthDays - i}
        </div>
      );
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const current = viewDate.date(d).format('YYYY-MM-DD');
      const isStart = current === startDate;
      const isEnd = current === endDate;
      const isInRange = startDate && endDate && dayjs(current).isBetween(startDate, endDate, 'day', '[]');

      days.push(
        <button
          key={d}
          onClick={() => handleDateClick(current)}
          className={`
            h-9 w-9 flex items-center justify-center text-xs font-bold rounded-xl transition-all relative
            ${isStart || isEnd ? 'bg-blue-600 text-white z-10 shadow-lg shadow-blue-600/30' : ''}
            ${isInRange && !isStart && !isEnd ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600' : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300'}
          `}
        >
          {d}
        </button>
      );
    }
    return days;
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`} ref={containerRef}>
      {label && <label className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">{label}</label>}

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full h-[42px] px-4 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200 transition-all hover:border-blue-500/50 shadow-sm"
        >
          <CalendarDays className="w-4 h-4 text-slate-400" />
          <span>
            {startDate ? dayjs(startDate).format('DD/MM/YYYY') : 'Từ ngày'}
            <span className="mx-2 text-slate-300">—</span>
            {endDate ? dayjs(endDate).format('DD/MM/YYYY') : 'Đến ngày'}
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-[100] mt-2 w-[320px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-5 animate-in zoom-in-95 duration-200 origin-top-left backdrop-blur-xl">
            <div className="flex items-center justify-between mb-5">
              <button onClick={() => setViewDate(viewDate.subtract(1, 'month'))} className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"><ChevronLeft size={18} /></button>
              <div className="text-sm font-bold text-slate-800 dark:text-white">
                Tháng {viewDate.format('M, YYYY')}
              </div>
              <button onClick={() => setViewDate(viewDate.add(1, 'month'))} className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"><ChevronRight size={18} /></button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
                <div key={d} className="h-9 flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {renderDays()}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/5 flex justify-between items-center">
              <button
                onClick={() => { onChange('', ''); setIsOpen(false); }}
                className="text-[11px] font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase"
              >
                Xóa
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[11px] font-bold uppercase shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all"
              >
                Áp dụng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
