import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { useEmployeeShifts } from "@/hooks/useEmployeeShifts";
import { AttendanceCell } from "./components/AttendanceCell";
import { HistoryFilters } from "./components/HistoryFilters";
import { useAuthStore } from "@/stores/authStore";

export const AttendanceHistoryTab = () => {
  // 1. Quản lý filters thời gian (Mặc định tuần hiện tại)
  const [filters, setFilters] = useState({
    start_date: dayjs().day(1).format("YYYY-MM-DD"),
    end_date: dayjs().day(7).format("YYYY-MM-DD"),
    search: "",
    view_mode: "week",
  });

  // 2. Gọi Hook lấy data thật - TRUYỀN THÊM SEARCH LÊN SERVER
  const { employeeShifts } = useEmployeeShifts({
    start_date: filters.start_date,
    end_date: filters.end_date,
    search: filters.search, // Thêm dòng này để Backend lọc
  });

  // 3. Tạo danh sách các ngày trong tuần để làm Header
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = dayjs(filters.start_date).add(i, "day");
      return {
        label: d.format("dddd"),
        date: d.format("DD/MM"),
        fullDate: d.format("YYYY-MM-DD"),
      };
    });
  }, [filters.start_date]);

  // 4. LOGIC QUAN TRỌNG: Nhóm dữ liệu và SẮP XẾP THEO GIỜ
  const sortedAndGroupedData = useMemo(() => {
    const groups: Record<string, any> = {};

    // Sắp xếp employeeShifts theo start_time trước khi nhóm
    const sortedShifts = [...employeeShifts].sort((a: any, b: any) => {
      return (a.start_time || "").localeCompare(b.start_time || "");
    });

    sortedShifts.forEach((item: any) => {
      // Logic lọc local: Hỗ trợ tìm cả Tên và Mã nhân viên
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesName = item.full_name?.toLowerCase().includes(searchLower);
        const matchesCode = item.code_user?.toLowerCase().includes(searchLower);

        if (!matchesName && !matchesCode) return;
      }

      const shiftKey = item.name;
      if (!groups[shiftKey]) {
        groups[shiftKey] = {
          info: { name: item.name, start: item.start_time, end: item.end_time },
          days: {},
        };
      }

      const dateKey = item.target_date;
      if (!groups[shiftKey].days[dateKey]) groups[shiftKey].days[dateKey] = [];
      groups[shiftKey].days[dateKey].push(item);
    });

    return groups;
  }, [employeeShifts, filters.search]);

  const { hasPermission } = useAuthStore();
  const isManager = hasPermission("Chấm công.Quản lý");

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-transparent  animate-in fade-in duration-500 overflow-hidden">
      <HistoryFilters filters={filters} setFilters={setFilters} isManager={isManager} />

      <div className="flex-1 overflow-auto rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-slate-900/50 backdrop-blur-xl shadow-sm custom-scrollbar relative">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-[30]">
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-white/5 shadow-sm">
              <th className="p-5 text-left text-xs font-bold text-slate-400 uppercase border-r border-b border-slate-200 dark:border-white/5 w-48 sticky left-0 bg-slate-50 dark:bg-slate-800 z-[40]">
                Ca làm việc
              </th>
              {weekDays.map((day) => (
                <th
                  key={day.fullDate}
                  className="p-4 text-center border-r border-b border-slate-200 dark:border-white/5 min-w-[180px] bg-slate-50 dark:bg-slate-800"
                >
                  <p className="text-[10px] font-bold text-slate-400 uppercase">
                    {day.label}
                  </p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {day.date}
                  </p>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="relative">
            {Object.keys(sortedAndGroupedData).map((shiftName) => (
              <tr
                key={shiftName}
                className="border-b border-slate-100 dark:border-white/5 last:border-0"
              >
                <td className="p-5 border-r border-slate-200 dark:border-white/5 align-top sticky left-0 bg-white dark:bg-slate-900 z-[20] shadow-[4px_0_8px_rgba(0,0,0,0.02)]">
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-200">
                    {shiftName}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">
                    {sortedAndGroupedData[shiftName].info.start?.slice(0, 5)} -{" "}
                    {sortedAndGroupedData[shiftName].info.end?.slice(0, 5)}
                  </p>
                </td>

                {weekDays.map((day, columnIndex) => {
                  const shiftsOnDay =
                    sortedAndGroupedData[shiftName].days[day.fullDate] || [];
                  return (
                    <td
                      key={day.fullDate}
                      className="p-2 border-r border-slate-200 dark:border-white/5 align-top bg-slate-50/30 dark:bg-transparent"
                    >
                      {shiftsOnDay.map((item: any) => {
                        const checkInLog = item.attendance_log?.find((l: any) => l.type === 'Check-in');
                        const checkOutLog = item.attendance_log?.find((l: any) => l.type === 'Check-out');
                        const checkInTime = checkInLog ? dayjs(checkInLog.check_time).format("HH:mm") : undefined;
                        const checkOutTime = checkOutLog ? dayjs(checkOutLog.check_time).format("HH:mm") : undefined;

                        let status: any = "not_checked";
                        if (item.display_status === "Đi muộn" || item.display_status === "Về sớm" || item.display_status === "Muộn & Về sớm") {
                          status = "late";
                        } else if (item.display_status === "Đúng giờ") {
                          status = "present";
                        } else if (item.is_absent) {
                          status = "absent";
                        }

                        return (
                          <AttendanceCell
                            key={item.id}
                            name={item.full_name}
                            checkIn={checkInTime}
                            checkOut={checkOutTime}
                            status={status}
                            displayStatus={item.display_status}
                            logs={item.attendance_log}
                            tooltipAlign={columnIndex >= 4 ? 'left' : 'right'}
                            onClick={() => { }}
                          />
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>


    </div>
  );
};
