import {  useMemo, useState } from "react";
import { useAttendance } from "@/hooks/useAttendance";
import { useAuthStore } from "@/stores/authStore";
import { useEmployeeShifts } from "@/hooks/useEmployeeShifts";
import { useGeolocation } from "@/hooks/useGeolocation"; // Hook vừa tách
import dayjs from "dayjs";

// Components nhỏ
import { AttendanceClock } from "./components/AttendanceClock";
import { CurrentShiftCard } from "./components/CurrentShiftCard";
import { AttendanceHeader } from "./components/AttendanceHeader";
import { TypeSelector } from "./components/TypeSelector";
import { ActionButton } from "./components/ActionButton";
import { StatusFooter } from "./components/StatusFooter";
import { getDistance } from "@/utils/geo";
import { useLocations } from "@/hooks/useLocations";
import toast from "react-hot-toast";
import { AttendanceResultModal } from "./components/AttendanceResultModal";

const MobileCheckIn = () => {
  const { user } = useAuthStore();
  const { handleCheck, isChecking } = useAttendance();
  const location = useGeolocation();

  const { locations } = useLocations();

  const nearestLocation = useMemo(() => {
    if (
      !locations ||
      locations.length === 0 ||
      location.loading ||
      location.error
    )
      return null;

    return locations.reduce((prev: any, curr: any) => {
      const distPrev = getDistance(
        location.lat,
        location.lng,
        prev.lat,
        prev.lng
      );
      const distCurr = getDistance(
        location.lat,
        location.lng,
        curr.lat,
        curr.lng
      );
      return distCurr < distPrev ? curr : prev;
    });
  }, [locations, location]);

  const [checkType, setCheckType] = useState<"check-in" | "check-out">(
    "check-in"
  );

  const [showResult, setShowResult] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any>(null);

  const today = dayjs().format("YYYY-MM-DD");
  const { employeeShifts, isLoading: isLoadingShifts } = useEmployeeShifts({
    start_date: today,
    end_date: today,
  });
  const myShift = useMemo(
  () => employeeShifts.find((s) => s.user_id === user?.id),
  [employeeShifts, user]
);

// --- BẮT ĐẦU ĐOẠN LOGIC MỚI CHO BÁC HUY ---
const status = useMemo(() => {
  if (!myShift) return { canAction: false, msg: "Không có ca làm việc" };

  const now = dayjs();
  const startTime = dayjs(`${today} ${myShift.start_time}`);
  const endTime = dayjs(`${today} ${myShift.end_time}`);

  // Tách chuỗi HH:mm:ss để tính buffer (Ví dụ: 01:00:00 -> 1 tiếng)
  const [inH, inM] = myShift.min_checkin_before.split(':').map(Number);
  const [outH, outM] = myShift.max_checkout_after.split(':').map(Number);

  const allowCheckinFrom = startTime.subtract(inH, 'hour').subtract(inM, 'minute');
  const allowCheckoutUntil = endTime.add(outH, 'hour').add(outM, 'minute');

  const logs = myShift.attendance_log || [];
  const hasCheckedIn = logs.some(l => l.type === 'Check-in');
  const hasCheckedOut = logs.some(l => l.type === 'Check-out');

  if (checkType === "check-in") {
    if (hasCheckedIn) return { canAction: false, msg: "Bác đã vào ca rồi!" };
    if (now.isBefore(allowCheckinFrom)) return { canAction: false, msg: `Chưa đến giờ (Mở lúc ${allowCheckinFrom.format('HH:mm')})` };
    if (now.isAfter(endTime)) return { canAction: false, msg: "Đã quá giờ vào ca" };
  }

  if (checkType === "check-out") {
    if (!hasCheckedIn) return { canAction: false, msg: "Bác phải vào ca trước đã!" };
    if (hasCheckedOut) return { canAction: false, msg: "Bác đã tan ca rồi!" };
    if (now.isAfter(allowCheckoutUntil)) return { canAction: false, msg: "Đã quá giờ tan ca quy định" };
  }

  return { canAction: true, msg: "Hợp lệ" };
}, [myShift, checkType, today]);

  const onAttendance = () => {
    if (!myShift) {
      return toast.error("Hôm nay bác không có ca làm việc nào!");
    }

    if (!nearestLocation) {
      return toast.error(
        "Không xác định được văn phòng. Bác kiểm tra lại GPS nhé!"
      );
    }

    handleCheck(
      {
        data: {
          user_id: (user?.id as number) || 0,
          type: checkType,
          device_info: navigator.userAgent,
          shift_id: myShift.shift_id,
          location_id: nearestLocation.id,
        },
        current_lng: location.lng,
        current_lat: location.lat,
      },
      {
        onSuccess: (res) => {
          setAttendanceData(res);
          setShowResult(true);
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <AttendanceHeader user={user} />

      <AttendanceClock />

      <CurrentShiftCard isLoading={isLoadingShifts} shift={myShift} />

      <TypeSelector value={checkType} onChange={setCheckType} />

      <ActionButton
        type={checkType}
        isLoading={isChecking || location.loading}
        // Nếu không hợp lệ thì disable luôn
        disabled={!myShift || location.error || !status.canAction}
        onClick={onAttendance}
      />

      {/* Hiện thông báo dưới nút nếu bị chặn */}
      {!status.canAction && myShift && (
        <p className="text-center text-[10px] font-bold text-rose-500 uppercase -mt-6">
          {status.msg}
        </p>
      )}

      <StatusFooter location={location} officeName={nearestLocation?.name} />

      <AttendanceResultModal
        isOpen={showResult}
        onClose={() => setShowResult(false)}
        data={attendanceData}
      />
    </div>
  );
};

export default MobileCheckIn;
