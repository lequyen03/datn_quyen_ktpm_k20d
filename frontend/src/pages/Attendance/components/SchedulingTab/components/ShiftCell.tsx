import { Plus, Lock } from 'lucide-react';
import dayjs from 'dayjs';

interface ShiftCellProps {
  shifts: any[];
  date: string;
  onClick: () => void;
}

export const ShiftCell = ({ shifts, date, onClick }: ShiftCellProps) => {
  const isPast = dayjs(date).isBefore(dayjs(), 'day');

  return (
    <td className="p-2 align-top border-r border-slate-100 dark:border-white/5 relative">
      <div
        onClick={isPast ? undefined : onClick}
        className={`min-h-[110px] p-2 rounded-[1rem] border transition-all duration-300 relative group/cell flex flex-col gap-2
          ${isPast
            ? "bg-slate-50/30 dark:bg-slate-900/40 border-slate-100 dark:border-white/5 cursor-not-allowed overflow-hidden"
            : "bg-white/60 dark:bg-slate-800/20 border-slate-200/60 dark:border-white/10 hover:border-cyan-500/50 hover:bg-white dark:hover:bg-slate-800/80 cursor-pointer shadow-sm hover:shadow-md"
          }`}
      >
        {/* Hiệu ứng kẻ sọc cho ngày quá khứ */}
        {isPast && (
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.05]"
            style={{
              backgroundImage: 'linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 50%, currentColor 50%, currentColor 75%, transparent 75%, transparent)',
              backgroundSize: '10px 10px'
            }}
          />
        )}

        <div className="flex flex-col gap-1.5 z-10">
          {shifts.map(s => (
            <div
              key={s.id}
              className={`p-2.5 rounded-xl border shadow-sm transition-all
                ${isPast
                  ? "bg-white/80 dark:bg-slate-800 border-slate-200 dark:border-white/10"
                  : "bg-white dark:bg-slate-700 border-slate-200 dark:border-white/20 group-hover/cell:border-cyan-500/40"
                }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className={`text-[11px] font-bold uppercase truncate leading-none
                  ${isPast
                    ? "text-slate-500 dark:text-slate-400"
                    : "text-cyan-700 dark:text-cyan-300"}
                `}>
                  {s.name}
                </p>
                {!s.is_active && (
                  <span className="shrink-0 px-1 py-0.5 bg-rose-500/10 text-[8px] font-bold text-rose-500 rounded uppercase border border-rose-500/20">
                    Ngưng
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <div className={`w-1 h-1 rounded-full ${isPast ? 'bg-slate-300' : 'bg-cyan-500'}`} />
                <p className={`text-[10px] font-bold font-mono
                  ${isPast ? "text-slate-400 dark:text-slate-500" : "text-slate-600 dark:text-slate-300"}
                `}>
                  {s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)}
                </p>
              </div>
            </div>
          ))}

          {/* Nút thêm mới */}
          {!isPast && (
            <div className={`flex-1 flex items-center justify-center transition-all transform
              ${shifts.length === 0
                ? "min-h-[60px] opacity-0 group-hover/cell:opacity-100 scale-90 group-hover/cell:scale-100"
                : "opacity-0 group-hover/cell:opacity-100 mt-1"
              }`}
            >
              <div className={`flex items-center justify-center bg-cyan-500 text-white rounded-full shadow-lg shadow-cyan-500/40 hover:scale-110 active:scale-95 transition-transform
                  ${shifts.length === 0 ? "p-2" : "w-6 h-6"}
               `}>
                <Plus size={shifts.length === 0 ? 16 : 12} />
              </div>
            </div>
          )}
        </div>

        {/* Icon khóa nhỏ */}
        {isPast && (
          <div className="absolute bottom-2 right-2 text-slate-300 dark:text-slate-600">
            <Lock size={12} />
          </div>
        )}
      </div>
    </td>
  );
};