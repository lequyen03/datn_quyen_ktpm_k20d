import { useState, useMemo } from "react"; // Dùng useMemo để tối ưu sorting
import { useShifts } from "@/hooks/useShifts";
import { Button } from "@/components/common/Button";
import { Clock, Plus, Pencil } from "lucide-react";
import { ShiftModal } from "../modals/ShiftModal";
import { ToggleSwitch } from "@/components/common/ToggleSwitch";

export const ShiftTab = () => {
  const { shifts, updateShift, isUpdating } = useShifts();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<any>(null);

  // 1. LOGIC SẮP XẾP: Ca Active lên đầu, Inactive xuống cuối
  const sortedShifts = useMemo(() => {
    return [...shifts].sort(
      (a, b) => Number(b.is_active) - Number(a.is_active)
    );
  }, [shifts]);

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "--:--";
    return timeStr.includes(":")
      ? timeStr.split(":").slice(0, 2).join(":")
      : timeStr;
  };

  // 2. HÀM TOGGLE TRẠNG THÁI
  const handleToggleStatus = (shift: any) => {
    updateShift({
      id: shift.id,
      payload: { ...shift, is_active: !shift.is_active },
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-600">
            <Clock size={20} />
          </div>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase">
            Danh mục ca làm việc
          </span>
        </div>
        <Button
          variant="primary"
          icon={Plus}
          size="sm"
          onClick={() => {
            setEditingShift(null);
            setIsModalOpen(true);
          }}
        >
          Thêm ca mới
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedShifts.map((shift) => (
          <div
            key={shift.id}
            className={`group relative p-5 bg-white dark:bg-slate-800/40 border rounded-[2rem] transition-all duration-300
              ${shift.is_active
                ? "border-slate-100 dark:border-white/5 hover:border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/5"
                : "border-slate-200/50 dark:border-white/5 opacity-60 grayscale-[0.8] shadow-none cursor-not-allowed"
              }`}
          >
            {/* TAG TRẠNG THÁI */}
            {!shift.is_active && (
              <span className="absolute top-4 left-[30%] px-2 py-1 bg-slate-200 dark:bg-white/10 text-slate-500 text-xs font-bold rounded-full uppercase">
                Ngưng hoạt động
              </span>
            )}

            <div className="flex justify-between items-start mb-4">
              <h3
                className={`font-bold uppercase text-sm ${shift.is_active
                    ? "text-slate-800 dark:text-white"
                    : "text-slate-400"
                  }`}
              >
                {shift.name}
              </h3>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Pencil}
                  onClick={() => {
                    setEditingShift(shift);
                    setIsModalOpen(true);
                  }}
                  disabled={!shift.is_active} // Không cho sửa ca đã tắt
                />

                {/* NÚT BẬT/TẮT THAY CHO NÚT XÓA */}
                <ToggleSwitch
                  checked={shift.is_active}
                  onChange={() => handleToggleStatus(shift)}
                  isLoading={isUpdating}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div
                className={`flex items-center justify-between p-3 rounded-2xl border transition-colors ${shift.is_active
                    ? "bg-cyan-500/5 dark:bg-cyan-500/10 border-cyan-500/20"
                    : "bg-slate-100 dark:bg-white/5 border-transparent"
                  }`}
              >
                <span
                  className={`text-[10px] font-bold uppercase ${shift.is_active ? "text-cyan-600/60" : "text-slate-400"
                    }`}
                >
                  Khung giờ
                </span>
                <span
                  className={`text-sm font-bold ${shift.is_active ? "text-cyan-600" : "text-slate-500"
                    }`}
                >
                  {formatTime(shift.start_time)} — {formatTime(shift.end_time)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center ">
                <div className="p-2 rounded-xl bg-slate-50/50 dark:bg-white/[0.02]">
                  <p className="text-xs text-slate-400  font-bold">
                    Vào sớm nhất
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    {formatTime(shift.min_checkin_before)}
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-slate-50/50 dark:bg-white/[0.02]">
                  <p className="text-xs text-slate-400 font-bold">
                    Ra muộn nhất
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    {formatTime(shift.max_checkout_after)}
                  </p>
                </div>
              </div>

              {/* THÊM HIỂN THỊ HỆ SỐ CÔNG */}
              <div className="flex items-center justify-between px-3 py-2 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                <span className="text-[10px] font-bold uppercase text-amber-600/60">Hệ số công</span>
                <span className="text-sm font-bold text-amber-600">x{shift.work_coefficient || "1.0"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ShiftModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingShift}
      />
    </div>
  );
};
