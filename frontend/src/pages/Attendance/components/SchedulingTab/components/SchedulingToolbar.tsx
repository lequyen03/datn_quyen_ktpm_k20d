import { Search, ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react';
import { InputField } from '@/components/common/InputField';
import { SelectField } from '@/components/common/SelectField';
import { Button } from '@/components/common/Button';
import { useDepartments } from '@/hooks/useDepartments'; // 1. Import Hook của bác

interface ToolbarProps {
  startDate: string;
  endDate: string;
  onPrev: () => void;
  onNext: () => void;
  onSearch: (val: string) => void;
  onDeptChange: (val: string | number) => void;
  deptValue: string | number;
}

export const SchedulingToolbar = ({
  startDate,
  endDate,
  onPrev,
  onNext,
  onSearch,
  onDeptChange,
  deptValue
}: ToolbarProps) => {

  // 2. Gọi Hook lấy danh sách phòng ban
  const { departments, isLoading } = useDepartments();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-4 mt-1">

      <div className="flex flex-wrap items-end gap-3">
        <InputField
          placeholder="Tìm tên, mã nhân viên..."
          icon={Search}
          containerClassName="w-64"
          className="!py-2.5"
          onChange={(e) => onSearch(e.target.value)}
        />

        {/* 3. Đổ dữ liệu động vào SelectField */}
        <SelectField
          id="scheduling-dept-filter"
          placeholder={isLoading ? "Đang tải..." : "Tất cả phòng ban"}
          options={departments} // Trực tiếp dùng mảng từ API
          value={deptValue}
          onChange={onDeptChange}
          containerClassName="w-56"
          isSearchable={true}
        />
      </div>

      {/* Phần điều hướng thời gian & Action Buttons giữ nguyên... */}
      <div className="flex items-center self-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
        <Button variant="ghost" size="sm" onClick={onPrev} className="!p-2 rounded-xl">
          <ChevronLeft size={18} />
        </Button>

        <div className="px-4 flex flex-col items-center min-w-[160px]">
          <span className="text-[10px] font-bold text-cyan-600 uppercase leading-none">Tuần làm việc</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-1">{startDate} — {endDate}</span>
        </div>

        <Button variant="ghost" size="sm" onClick={onNext} className="!p-2 rounded-xl">
          <ChevronRight size={18} />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" size="md" icon={Download}>Xuất file</Button>
        <Button variant="primary" size="md" icon={Plus}>Thêm lịch nhanh</Button>
      </div>
    </div>
  );
};