import React, { useState, useRef, useEffect } from 'react';
import { CalendarDays, ChevronDown, Check } from 'lucide-react';
import type { TimeRange } from '@/types/dashboard';

// Tách mảng dữ liệu ra để dễ map và quản lý
const TIME_OPTIONS: { value: TimeRange; label: string }[] = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'yesterday', label: 'Hôm qua' },
  { value: 'this_week', label: 'Tuần này' },
  { value: 'last_week', label: 'Tuần trước' },
  { value: 'this_month', label: 'Tháng này' },
  { value: 'last_month', label: 'Tháng trước' },
  { value: 'this_quarter', label: 'Quý này' },
  { value: 'this_year', label: 'Năm nay' },
];

interface Props {
  value: TimeRange;
  onChange: (val: TimeRange) => void;
}

export const DashboardFilter: React.FC<Props> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Tìm label của option đang được chọn để hiển thị ra ngoài
  const currentLabel = TIME_OPTIONS.find(opt => opt.value === value)?.label || 'Chọn kỳ báo cáo';

  // Logic: Click ra ngoài khu vực dropdown thì tự động đóng lại
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (val: TimeRange) => {
    onChange(val);
    setIsOpen(false); // Chọn xong tự đóng menu
  };

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* NÚT BẤM (TRIGGER) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2.5 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 shadow-sm hover:bg-white dark:hover:bg-slate-800 transition-all duration-200 ${
          isOpen ? 'ring-2 ring-cyan-500/50 border-cyan-300 dark:border-cyan-700/50' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Kỳ báo cáo: <span className="text-cyan-700 dark:text-cyan-400 ml-1">{currentLabel}</span>
          </span>
        </div>
        {/* Icon mũi tên xoay lật 180 độ khi mở */}
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-cyan-500' : ''}`} />
      </button>

      {/* DANH SÁCH DROPDOWN TỰ CUSTOM (MENU) */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl shadow-xl z-50 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200 origin-top">
          <div className="max-h-64 overflow-y-auto custom-scrollbar pr-1 space-y-0.5">
            {TIME_OPTIONS.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <div
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {opt.label}
                  {/* Có dấu tick cho item đang được chọn */}
                  {isSelected && <Check className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
      
    </div>
  );
};