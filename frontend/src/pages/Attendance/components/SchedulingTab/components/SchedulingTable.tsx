import { useMemo } from 'react';
import { User } from 'lucide-react';
import { ShiftCell } from './ShiftCell';

interface TableProps {
  employees: any[];
  weekDays: any[];
  employeeShifts: any[];
  onCellClick: (emp: any, date: string) => void;
}

export const SchedulingTable = ({ employees, weekDays, employeeShifts, onCellClick }: TableProps) => {
  // Fix 2: Memo hóa map nhóm shift theo user_id + date
  // Thay vì gọi .filter() 350 lần mỗi render, chỉ tính 1 lần
  const shiftMap = useMemo(() => {
    const map: Record<string, any[]> = {};
    employeeShifts.forEach(s => {
      const key = `${s.user_id}_${s.target_date}`;
      if (!map[key]) map[key] = [];
      map[key].push(s);
    });
    return map;
  }, [employeeShifts]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden rounded-[1rem] border border-slate-100 dark:border-white/5 bg-white dark:bg-slate-900 shadow-xl mt-2 relative">
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-separate border-spacing-0">
          <thead className="sticky top-0 z-[50]">
            <tr className="bg-slate-50 dark:bg-slate-900">
              <th className="p-6 text-xs font-bold uppercase text-slate-400 sticky left-0 top-0 bg-slate-50 dark:bg-slate-900 z-[60] w-64 border-r border-b border-slate-100 dark:border-white/5">
                Nhân sự
              </th>
              {weekDays.map(day => (
                <th key={day.date} className="p-4 min-w-[160px] text-center bg-slate-50 dark:bg-slate-900 border-r border-b border-slate-100 dark:border-white/5 shadow-sm">
                  <p className="text-xs font-bold uppercase text-slate-400">{day.label}</p>
                  <p className="text-xs font-bold text-cyan-500 mt-1">{day.shortDate}</p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {employees.map(emp => (
              <tr key={emp.id} className="group hover:bg-cyan-500/[0.02] transition-colors">
                <td className="p-5 sticky left-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm z-[10] border-r border-slate-100 dark:border-white/5 shadow-[4px_0_10px_rgba(0,0,0,0.02)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-white/5 dark:to-white/10 flex items-center justify-center text-slate-400 shadow-inner">
                      <User size={20} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate leading-tight">
                        {emp.profile?.full_name}
                      </span>
                      <span className="text-xs font-bold text-slate-400 mt-0.5">
                        {emp.code_user}
                      </span>
                    </div>
                  </div>
                </td>
                {weekDays.map(day => (
                  <ShiftCell 
                    key={day.date}
                    date={day.date}
                    // Dùng map O(1) thay vì filter O(n) mỗi ô
                    shifts={shiftMap[`${emp.id}_${day.date}`] || []}
                    onClick={() => onCellClick(emp, day.date)}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-3 bg-slate-50/50 dark:bg-white/5 border-t border-slate-100 dark:border-white/5 text-[9px] text-slate-400 font-bold uppercase text-center">
        Tổng số: {employees.length} nhân sự đang hiển thị
      </div>
    </div>
  );
};