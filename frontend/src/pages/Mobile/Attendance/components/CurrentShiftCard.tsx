import { Clock, Loader2, AlertCircle } from 'lucide-react';

export const CurrentShiftCard = ({ isLoading, shift }: any) => {

  // 1. Trạng thái đang tải dữ liệu
  if (isLoading) {
    return (
      <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-8 border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
        <p className="text-xs font-bold text-slate-400 uppercase">Đang kiểm tra lịch làm...</p>
      </div>
    );
  }

  // 2. Trạng thái không có ca làm việc
  if (!shift) {
    return (
      <div className="bg-rose-50 dark:bg-rose-500/5 rounded-[2rem] p-6 border border-rose-100 dark:border-rose-500/20 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white">
          <AlertCircle size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-rose-600 uppercase">Không có ca gán</h3>
          <p className="text-[10px] font-bold text-rose-400">Hôm nay bác không có lịch làm việc.</p>
        </div>
      </div>
    );
  }

  // 3. Render dữ liệu thực tế
  return (
    <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-5 border border-slate-100 dark:border-white/5 shadow-inner animate-in fade-in zoom-in duration-300">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
          <Clock size={24} />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase">Ca hiện tại</h3>
          <p className="text-lg font-bold text-slate-700 dark:text-slate-200 uppercase">
            {shift.name || "N/A"}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-slate-500 font-bold">
          <Clock size={16} className="text-cyan-500" />
          <span>
            Thời gian: {shift.start_time?.slice(0, 5)} - {shift.end_time?.slice(0, 5)}
          </span>
        </div>

      </div>
    </div>
  );
};