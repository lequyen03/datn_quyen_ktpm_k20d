import React, { useState, useEffect } from "react";
import { PortalModal } from "@/components/common/PortalModal";
import { InputField } from "@/components/common/InputField";
import { Button } from "@/components/common/Button";
import { useShifts } from "@/hooks/useShifts";
import { Clock, Save, CalendarClock, Settings2, Coins } from "lucide-react";
import { TimeSelect } from "@/components/common/TimeSelect";
import toast from "react-hot-toast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; // Dữ liệu khi bấm vào nút Sửa
}

const initialFormState = {
  name: "",
  start_time: "00:00",
  end_time:"00:00",
  min_checkin_before:"00:00",
  max_checkout_after: "00:00",
  is_active: true,
  work_coefficient: 1.0,
};

export const ShiftModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { addShift, updateShift, isAdding, isUpdating } = useShifts();
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. CHẶN ĐỨNG KHI TÊN TRỐNG
    if (!formData.name.trim()) {
      toast.error("Vui lòng nhập tên ca làm việc bác Huy ơi!");
      return; // Dừng cuộc chơi ở đây, không call API nữa
    }

    // 2. NẾU OK THÌ MỚI CHẠY TIẾP
    if (initialData?.id) {
      updateShift(
        { id: initialData.id, payload: formData },
        { onSuccess: onClose }
      );
    } else {
      addShift(formData, {
        onSuccess: onClose,
      });
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Cập nhật ca làm việc" : "Thiết lập ca làm việc mới"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Tên ca làm việc */}
        <div className="bg-slate-50 dark:bg-white/5 p-5 rounded-[2rem] border border-slate-100 dark:border-white/5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <InputField
              label="Tên ca làm việc"
              icon={CalendarClock}
              placeholder="VD: Ca Hành Chính, Ca Sáng, Ca Gãy..."
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="md:col-span-1">
            <InputField
              label="Hệ số công"
              icon={Coins}
              type="number"
              step="0.1"
              placeholder="1.0"
              required
              value={formData.work_coefficient}
              onChange={(e) => setFormData({ ...formData, work_coefficient: Number(e.target.value) })}
            />
          </div>
        </div>

        {/* 2. Khung giờ chính */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* CỘT 1: THỜI GIAN LÀM VIỆC */}
          <div className="p-6 bg-cyan-500/[0.03] dark:bg-cyan-500/5 rounded-[2.5rem] border border-cyan-500/10 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Clock size={14} />
              </div>
              <h4 className="text-xs font-bold text-cyan-600 uppercase">
                Khung giờ làm việc
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <TimeSelect
                label="Giờ vào"
                value={formData.start_time.slice(0, 5)} // Đảm bảo chỉ lấy HH:mm
                onChange={(val) =>
                  setFormData({ ...formData, start_time: val })
                }
              />
              <TimeSelect
                label="Giờ ra"
                value={formData.end_time.slice(0, 5)}
                onChange={(val) => setFormData({ ...formData, end_time: val })}
              />
            </div>
          </div>

          {/* CỘT 2: GIỚI HẠN CHẤM CÔNG */}
          <div className="p-6 bg-amber-500/[0.03] dark:bg-amber-500/5 rounded-[2.5rem] border border-amber-500/10 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Settings2 size={14} />
              </div>
              <h4 className="text-xs font-bold text-amber-600 uppercase">
                Giới hạn chấm công
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <TimeSelect
                label="Vào sớm nhất"
                value={formData.min_checkin_before.slice(0, 5)}
                onChange={(val) =>
                  setFormData({ ...formData, min_checkin_before: val })
                }
              />
              <TimeSelect
                label="Ra muộn nhất"
                value={formData.max_checkout_after.slice(0, 5)}
                onChange={(val) =>
                  setFormData({ ...formData, max_checkout_after: val })
                }
              />
            </div>
          </div>
        </div>

        {/* 3. Footer Buttons */}
        <div className="flex gap-3 pt-6 border-t border-slate-100 dark:border-white/5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={onClose}
            type="button"
          >
            Hủy bỏ
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            type="submit"
            isLoading={isAdding || isUpdating}
            icon={initialData ? Save : Clock}
            disabled={!formData.name.trim()}
          >
            {initialData ? "Lưu thay đổi" : "Kích hoạt ca làm"}
          </Button>
        </div>
      </form>
    </PortalModal>
  );
};
