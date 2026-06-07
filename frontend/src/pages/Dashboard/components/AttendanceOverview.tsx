
import { GlassCard } from '@/components/common/GlassCard';
import {type AttendanceSummary } from '@/types/dashboard';

interface Props {
  data: AttendanceSummary;
}

export const AttendanceOverview = ({ data }: Props) => {
  const total = data.present + data.halfDay + data.absent;
  
  // Tính % để làm thanh progress bar css
  const presentPct = (data.present / total) * 100;
  const halfDayPct = (data.halfDay / total) * 100;
  const absentPct = (data.absent / total) * 100;

  return (
    <GlassCard className="p-6">
      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Tình trạng chấm công hôm nay</h3>
      
      {/* Thanh Progress tổng hợp */}
      <div className="h-4 w-full flex rounded-full overflow-hidden mb-6 bg-slate-100 dark:bg-slate-800">
        <div style={{ width: `${presentPct}%` }} className="bg-emerald-500 transition-all duration-500" title="Đi đủ"></div>
        <div style={{ width: `${halfDayPct}%` }} className="bg-amber-400 transition-all duration-500" title="Nghỉ 0.5 ngày"></div>
        <div style={{ width: `${absentPct}%` }} className="bg-rose-500 transition-all duration-500" title="Vắng mặt"></div>
      </div>

      {/* Chú thích chi tiết */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{data.present}</p>
          <p className="text-xs font-medium text-emerald-600/70 dark:text-emerald-400/70 mt-1 uppercase">Đi đủ</p>
        </div>
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{data.halfDay}</p>
          <p className="text-xs font-medium text-amber-600/70 dark:text-amber-400/70 mt-1 uppercase">Nghỉ nửa ngày</p>
        </div>
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20">
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">{data.absent}</p>
          <p className="text-xs font-medium text-rose-600/70 dark:text-rose-400/70 mt-1 uppercase">Vắng mặt</p>
        </div>
      </div>
    </GlassCard>
  );
};