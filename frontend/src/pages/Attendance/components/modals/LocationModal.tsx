import React, { useState, useEffect } from "react";
import { PortalModal } from "@/components/common/PortalModal";
import { InputField } from "@/components/common/InputField";
import { Button } from "@/components/common/Button";
import { ToggleSwitch } from "@/components/common/ToggleSwitch"; // Đồ chơi bác thích đây
import { useLocations } from "@/hooks/useLocations";
import { MapPin, Target, Home, Save, LocateFixed } from "lucide-react";
import { toast } from "react-hot-toast";
import { MapPicker } from "@/components/common/MapPicker";

export const LocationModal = ({ isOpen, onClose, initialData }: any) => {
  const { addLocation, updateLocation, isAdding, isUpdating } = useLocations();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    longitude: 105.8542,
    latitude: 21.0285,
    radius_meters: 100,
    is_active: true,
  });

  const autoGetLocation = () => {
    if (navigator.geolocation) {
      const loadingGps = toast.loading("Đang xác định vị trí của bác...");

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          toast.success("Đã định vị được vị trí hiện tại!", { id: loadingGps });
        },
        () => {
          toast.error("Không thể lấy vị trí. Bác kiểm tra lại quyền GPS nhé!", {
            id: loadingGps,
          });
        },
        { enableHighAccuracy: true }
      );
    }
  };

  // 3. Xử lý logic khi mở Modal
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        // Nếu là SỬA: Lấy dữ liệu của thằng cũ
        setFormData(initialData);
      } else {
        // Nếu là THÊM MỚI: Reset form và TỰ ĐỘNG DÒ GPS
        setFormData({
          name: "",
          address: "",
          longitude: 105.8542,
          latitude: 21.0285,
          radius_meters: 100,
          is_active: true,
        });
        autoGetLocation(); // <--- ĐIỂM NHẤN ĐÂY BÁC
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error("Tên chi nhánh đâu bác?");

    initialData?.id
      ? updateLocation(
          { id: initialData.id, payload: formData },
          { onSuccess: onClose }
        )
      : addLocation(formData, { onSuccess: onClose });
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Cấu hình tọa độ điểm điểm"
      size="xl"
    >
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-5 gap-8"
      >
        {/* BÊN TRÁI: BẢN ĐỒ CHIẾM 3 CỘT */}
        <div className="lg:col-span-3 space-y-4 relative group">
          {/* NÚT LẤY LẠI TỌA ĐỘ HIỆN TẠI (FLOATING BUTTON) */}
          <button
            type="button"
            onClick={autoGetLocation} // Gọi lại hàm bác đã viết cực ngon ở trên
            className="absolute top-4 right-4 z-[1000] p-3 bg-white dark:bg-slate-800 text-rose-500 rounded-2xl shadow-2xl border border-slate-100 dark:border-white/10 hover:scale-110 active:scale-95 transition-all group-hover:ring-4 group-hover:ring-rose-500/20"
            title="Quay về vị trí hiện tại của tôi"
          >
            <LocateFixed size={20} className="animate-pulse" />
          </button>

          <MapPicker
            lat={formData.latitude}
            lng={formData.longitude}
            radius={formData.radius_meters}
            onChange={(lat, lng) =>
              setFormData({ ...formData, latitude: lat, longitude: lng })
            }
          />
          <div className="flex gap-4 p-4 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
            <div className="flex-1 space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase ">
                Vĩ độ
              </p>
              <input
                readOnly
                value={formData.latitude}
                className="w-full bg-transparent border-none  text-sm font-bold text-rose-500 focus:ring-0"
              />
            </div>
            <div className="flex-1 space-y-1 border-l border-slate-200 dark:border-white/10 pl-4">
              <p className="text-xs font-bold text-slate-400 uppercase">
                Kinh độ
              </p>
              <input
                readOnly
                value={formData.longitude}
                className="w-full bg-transparent border-none  text-sm font-bold text-cyan-500 focus:ring-0"
              />
            </div>
          </div>
        </div>

        {/* BÊN PHẢI: THÔNG TIN CHI TIẾT */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <InputField
              label="Tên chi nhánh"
              icon={Home}
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
            <InputField
              label="Địa chỉ"
              icon={MapPin}
              required
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
            />
            <InputField
              label="Bán kính (mét)"
              icon={Target}
              type="number"
              value={formData.radius_meters}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  radius_meters: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="p-5 bg-emerald-500/5 rounded-3xl border border-emerald-500/10 flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-emerald-600">
                Trạng thái hoạt động
              </p>
              <p className="text-xs text-slate-500">
                Cho phép nhân viên chấm công tại đây
              </p>
            </div>
            <ToggleSwitch
              checked={formData.is_active}
              onChange={() =>
                setFormData({ ...formData, is_active: !formData.is_active })
              }
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={onClose}
              type="button"
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              type="submit"
              isLoading={isAdding || isUpdating}
              icon={Save}
            >
              Lưu lại
            </Button>
          </div>
        </div>
      </form>
    </PortalModal>
  );
};
