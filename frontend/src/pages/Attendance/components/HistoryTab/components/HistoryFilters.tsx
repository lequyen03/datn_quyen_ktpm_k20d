import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/common/Button";
import { InputField } from "@/components/common/InputField";
// import { SelectField } from "@/components/common/SelectField";
import dayjs from "dayjs";

export const HistoryFilters = ({ filters, setFilters, isManager }: any) => {
  const handlePrevWeek = () => {
    const newStart = dayjs(filters.start_date).subtract(7, 'day').format('YYYY-MM-DD');
    const newEnd = dayjs(filters.end_date).subtract(7, 'day').format('YYYY-MM-DD');
    setFilters({ ...filters, start_date: newStart, end_date: newEnd });
  };

  const handleNextWeek = () => {
    const newStart = dayjs(filters.start_date).add(7, 'day').format('YYYY-MM-DD');
    const newEnd = dayjs(filters.end_date).add(7, 'day').format('YYYY-MM-DD');
    setFilters({ ...filters, start_date: newStart, end_date: newEnd });
  };

  return (
    <div className="space-y-3 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Search dùng InputField có sẵn */}
          {isManager && (
            <InputField
              placeholder="Tìm tên, mã nhân viên..."
              icon={Search}
              containerClassName="w-64"
              className="!py-2.5"
              value={filters.search || ""}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              onClear={() => setFilters({ ...filters, search: "" })}
            />
          )}
        </div>

        {/* Bộ chuyển tuần */}
        <div className="flex items-center bg-white/50 dark:bg-slate-800/40 border border-slate-200 dark:border-white/10 rounded-xl p-1 shadow-sm">
          <Button
            variant="ghost"
            size="sm"
            className="!p-1.5 hover:bg-cyan-500/10 text-cyan-500"
            onClick={handlePrevWeek}
          >
            <ChevronLeft size={18} />
          </Button>
          <div className="px-4 flex flex-col items-center min-w-[160px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase ">
              Khoảng thời gian
            </span>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {dayjs(filters.start_date).format("DD/MM")} -{" "}
              {dayjs(filters.end_date).format("DD/MM/YYYY")}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="!p-1.5 hover:bg-cyan-500/10 text-cyan-500"
            onClick={handleNextWeek}
          >
            <ChevronRight size={18} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-6 px-2">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <div className="w-3 h-3 rounded bg-blue-500" /> Đúng giờ
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <div className="w-3 h-3 rounded bg-amber-500" /> Đi muộn / Về sớm
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <div className="w-3 h-3 rounded bg-orange-500" /> Chưa chấm công
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
            <div className="w-3 h-3 rounded bg-slate-300" /> Nghỉ làm
          </div>
        </div>
      </div>


    </div>
  );
};