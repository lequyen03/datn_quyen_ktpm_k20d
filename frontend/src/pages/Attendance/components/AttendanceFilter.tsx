import React from 'react';
import { Search, Calendar as CalendarIcon } from 'lucide-react';
import {type AttendanceFilters } from '@/types/attendance';

interface Props {
  filters: AttendanceFilters;
  onChange: (key: keyof AttendanceFilters, value: string) => void;
}

export const AttendanceFilter: React.FC<Props> = ({ filters, onChange }) => {
  return (
    <>
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tìm kiếm</label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Mã NV, Tên..."
            className="w-full pl-9 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-slate-700 dark:text-white placeholder-slate-400 text-sm transition-all"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Ngày chấm công</label>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
            <CalendarIcon className="w-4 h-4" />
          </span>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onChange('date', e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-slate-700 dark:text-white text-sm transition-all cursor-pointer"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Trạng thái</label>
        <select
          value={filters.status}
          onChange={(e) => onChange('status', e.target.value)}
          className="w-full px-3 py-2 bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-slate-700 dark:text-white text-sm transition-all cursor-pointer"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="present">Đi làm đủ</option>
          <option value="late">Đi muộn / Về sớm</option>
          <option value="half_day">Nghỉ 0.5 ngày</option>
          <option value="absent">Vắng mặt</option>
        </select>
      </div>
    </>
  );
};