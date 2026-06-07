import React, { useMemo, useTransition } from "react";
import { Tabs } from "@/components/common/Tabs";
import { Clock, MapPin, CalendarDays, History } from "lucide-react";
import { LocationTab } from "./components/LocationTab";
import { SchedulingTab } from "./components/SchedulingTab";
import { ShiftTab } from "./components/ShiftTab";
import { useAttendanceUIStore } from "@/stores/useAttendanceUIStore";
import { AttendanceHistoryTab } from "./components/HistoryTab";
import { useAuthStore } from "@/stores/authStore";
import { useIsFetching } from "@tanstack/react-query";
import { LoadingOverlay } from "./components/common/LoadingOverlay";

const AttendancePage: React.FC = () => {
  const { user } = useAuthStore();
  const [isPending, startTransition] = useTransition(); // Kỹ thuật xử lý lag render cho bảng lớn

  const permissions = user?.permissions || [];
  const hasPermission = (p: string) => {
    if (!permissions) return false;
    return permissions.some((item: any) =>
      typeof item === 'string' ? item === p : item.code === p
    );
  };

  const { activeTab, setActiveTab } = useAttendanceUIStore();

  // Loading khi API đang gọi
  const isFetchingShifts = useIsFetching({ queryKey: ['employee-shifts'] });
  const isFetchingEmployees = useIsFetching({ queryKey: ['employees'] });

  // Tổng hợp trạng thái Loading: Đang tải API HOẶC Đang render bảng nặng
  const isLoading = isPending || isFetchingShifts > 0 || isFetchingEmployees > 0;

  const handleTabChange = (id: string) => {
    // Đổi tab NGAY LẬP TỨC để UX không bị trễ
    setActiveTab(id);
    // startTransition chỉ dùng để trigger isPending cho LoadingOverlay
    // mà không làm trễ việc active tab
    startTransition(() => {});
  };

  const allTabs = useMemo(() => [
    {
      id: "shifts",
      label: "Ca làm việc",
      icon: Clock,
      content: <ShiftTab />,
      permission: "Chấm công.Quản lý"
    },
    {
      id: "locations",
      label: "Địa điểm chấm công",
      icon: MapPin,
      content: <LocationTab />,
      permission: "Chấm công.Quản lý"
    },
    {
      id: "scheduling",
      label: "Sắp xếp lịch làm việc",
      icon: CalendarDays,
      content: <SchedulingTab />,
      permission: "Chấm công.Quản lý"
    },
    {
      id: "history",
      label: "Bảng chấm công",
      icon: History,
      content: <AttendanceHistoryTab />,
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []); // [] vì các component này không có props thành đổi

  const configTabs = allTabs.filter(tab => !tab.permission || hasPermission(tab.permission));

  return (
    <div className="absolute inset-4 md:inset-6 flex flex-col overflow-hidden">
      {/* Loading bao trùm toàn trang, che đi sự khựng khi render bảng lớn */}
      {isLoading && <LoadingOverlay message="Đang xử lý dữ liệu..." />}

      <Tabs
        tabs={configTabs}
        activeTab={activeTab}
        onChange={handleTabChange}
        className="flex-1 overflow-hidden"
      />
    </div>
  );
};

export default AttendancePage;
