import { useState, useEffect } from "react";
import { PortalModal } from "@/components/common/PortalModal";
import { Button } from "@/components/common/Button";
import { InputField } from "@/components/common/InputField"; // Dùng hàng của bác
import { ToggleSwitch } from "@/components/common/ToggleSwitch"; // Dùng hàng của bác
import {
  Check,
  Calendar,
  Users,
  Clock,
  Plus,
  CalendarDays,
} from "lucide-react";
import { useShifts } from "@/hooks/useShifts";
import { useEmployees } from "@/hooks/useEmployees";
import dayjs from "dayjs";

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  employee: any;
  onSave: (data: any) => void;
  isAssigning?: boolean;
  currentShifts?: any[];
}

export const ScheduleModal = ({
  isOpen,
  onClose,
  selectedDate,
  employee,
  onSave,
  isAssigning = false,
  currentShifts = [],
}: ScheduleModalProps) => {
  const { shifts } = useShifts();
  const { employees } = useEmployees({
    search: "",
    department: "",
    status: "",
    position: "",
  });

  // 1. STATE QUẢN LÝ CHẾ ĐỘ
  const [isRecurring, setIsRecurring] = useState(false); // Mặc định là KHÔNG lặp lại
  const [selectedShifts, setSelectedShifts] = useState<number[]>([]);
  const [repeatDays, setRepeatDays] = useState<number[]>([
    dayjs(selectedDate).day(),
  ]);
  const [endDate, setEndDate] = useState(
    dayjs(selectedDate).add(1, "month").format("YYYY-MM-DD")
  );
  const [otherEmployees, setOtherEmployees] = useState<number[]>([]);

  // Reset khi mở modal
  useEffect(() => {
    if (isOpen) {
      setIsRecurring(false);
      setRepeatDays([dayjs(selectedDate).day()]);
    }
  }, [isOpen, selectedDate]);

  const getBeDay = (dateStr: string) => (dayjs(dateStr).day() + 6) % 7;

  const days = [
    { label: "T2", value: 0 },
    { label: "T3", value: 1 },
    { label: "T4", value: 2 },
    { label: "T5", value: 3 },
    { label: "T6", value: 4 },
    { label: "T7", value: 5 },
    { label: "CN", value: 6 },
  ];

  useEffect(() => {
    if (isOpen) {
      setIsRecurring(false);
      setRepeatDays([getBeDay(selectedDate)]); // Reset về đúng chuẩn BE
    }
  }, [isOpen, selectedDate]);

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Thiết lập lịch làm việc"
      size="xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CỘT TRÁI: CHỌN CA & THỜI GIAN */}
        <div className="space-y-6">
          {/* PHẦN 1: CHỌN CA */}
          <section>
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
              <Clock size={14} /> Chọn ca làm việc
            </h4>
            <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
              {shifts
                .filter((s) => s.is_active)
                .map((s) => {
                  const isAlreadyAssigned = currentShifts.some(cs => cs.shift_id === s.id);
                  const isSelected = selectedShifts.includes(s.id);

                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (isAlreadyAssigned) return; // Không cho chọn nếu đã gán
                        setSelectedShifts((prev) =>
                          prev.includes(s.id)
                            ? prev.filter((id) => id !== s.id)
                            : [...prev, s.id]
                        )
                      }}
                      className={`p-3 rounded-2xl border-2 transition-all flex justify-between items-center
                      ${isAlreadyAssigned
                          ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed"
                          : isSelected
                            ? "border-cyan-500 bg-cyan-500/5 shadow-lg shadow-cyan-500/10 cursor-pointer"
                            : "border-slate-100 dark:border-white/5 hover:border-slate-200 cursor-pointer"
                        }`}
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase leading-none">
                            {s.name}
                          </p>
                          {isAlreadyAssigned && (
                            <span className="px-1.5 py-0.5 bg-slate-200 text-[8px] font-bold text-slate-500 rounded uppercase">
                              Đã gán
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 font-bold font-mono mt-1">
                          {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)}
                        </p>
                      </div>
                      {isSelected && !isAlreadyAssigned && (
                        <Check size={16} className="text-cyan-500" />
                      )}
                      {isAlreadyAssigned && (
                        <Check size={16} className="text-slate-400" />
                      )}
                    </div>
                  );
                })}
            </div>
          </section>

          {/* PHẦN 2: THỜI GIAN (ĐIỂM NHẤN CỦA BÁC ĐÂY) */}
          <section className="p-5 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <CalendarDays size={18} className="text-cyan-500" />
                <span className="text-xs font-bold">Lặp lại hàng tuần</span>
              </div>
              <ToggleSwitch
                checked={isRecurring}
                onChange={() => setIsRecurring(!isRecurring)}
              />
            </div>

            {!isRecurring ? (
              // CHẾ ĐỘ 1: CHỈ MỘT NGÀY
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-xs font-bold text-slate-400 uppercase">
                  Áp dụng duy nhất cho ngày:
                </p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {dayjs(selectedDate).format("DD [tháng] MM, YYYY")} (
                  {
                    days.find((d) => d.value === dayjs(selectedDate).day())
                      ?.label
                  }
                  )
                </p>
              </div>
            ) : (
              // CHẾ ĐỘ 2: LẶP LẠI
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex justify-between gap-1">
                  {days.map((d) => (
                    <button
                      key={d.value}
                      onClick={() =>
                        setRepeatDays((prev) =>
                          prev.includes(d.value)
                            ? prev.filter((v) => v !== d.value)
                            : [...prev, d.value]
                        )
                      }
                      className={`flex-1 h-9 rounded-xl text-xs font-bold transition-all
                        ${repeatDays.includes(d.value)
                          ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20"
                          : "text-slate-400 bg-white dark:bg-slate-800 hover:bg-slate-100"
                        }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <InputField
                  label="Ngày kết thúc lặp"
                  type="date"
                  icon={Calendar}
                  value={endDate}
                  min={selectedDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="!py-2"
                />
              </div>
            )}
          </section>
        </div>

        {/* CỘT PHẢI: GÁN CHO NHÂN VIÊN KHÁC */}
        <div className="space-y-6">
          <section className="h-full flex flex-col">
            <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
              <Users size={14} /> Áp dụng tương tự cho
            </h4>
            <div className="flex-1 overflow-y-auto max-h-[350px] p-4 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5 space-y-2 custom-scrollbar">
              {employees
                .filter((e) => e.id !== employee.id)
                .map((e) => (
                  <div
                    key={e.id}
                    onClick={() =>
                      setOtherEmployees((prev) =>
                        prev.includes(e.id)
                          ? prev.filter((id) => id !== e.id)
                          : [...prev, e.id]
                      )
                    }
                    className={`p-3 rounded-xl cursor-pointer flex items-center gap-3 transition-colors
                    ${otherEmployees.includes(e.id)
                        ? "bg-cyan-500/10 text-cyan-600"
                        : "hover:bg-slate-200/30 text-slate-500"
                      }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${otherEmployees.includes(e.id)
                          ? "bg-cyan-500"
                          : "bg-slate-300"
                        }`}
                    />
                    <span className="text-xs font-bold">
                      {e.profile.full_name}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>

      <div className="flex gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Bỏ qua
        </Button>
        <Button
          variant="primary"
          className="flex-1"
          icon={Plus}
          isLoading={isAssigning}
          onClick={() =>
            onSave({
              selectedShifts,
              isRecurring,
              // 2. Khi lưu: Nếu không lặp thì gửi cái getBeDay của ngày chọn,
              // còn nếu lặp thì gửi mảng repeatDays (vốn đã theo chuẩn 0-6 của bác)
              repeatDays: isRecurring ? repeatDays : [getBeDay(selectedDate)],
              applicable_from: selectedDate,
              applicable_to: isRecurring ? endDate : selectedDate,
              otherEmployees,
            })
          }
        >
          Lưu lịch làm việc
        </Button>
      </div>
    </PortalModal>
  );
};
