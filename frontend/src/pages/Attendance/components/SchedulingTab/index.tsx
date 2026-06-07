import { useState, useMemo } from "react";
import { useEmployees } from "@/hooks/useEmployees";
import { useEmployeeShifts } from "@/hooks/useEmployeeShifts";
import dayjs from "dayjs";
import { SchedulingToolbar } from "./components/SchedulingToolbar";
import { SchedulingTable } from "./components/SchedulingTable";
import { ScheduleModal } from "../modals/ScheduleModal";

export const SchedulingTab = () => {
  const [filters, setFilters] = useState({
    search: "",
    department: "",
    status: "",
    position: "",
  });
  const [currentWeek, setCurrentWeek] = useState(dayjs().startOf("week"));

  const { employees } = useEmployees(filters);
  const { employeeShifts, assignShift, isAssigning } = useEmployeeShifts({
    start_date: currentWeek.format("YYYY-MM-DD"),
    end_date: currentWeek.add(6, "day").format("YYYY-MM-DD"),
    search: filters.search, // Thêm dòng này
  });

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    date: string;
    employee: any | null; // Để null ban đầu là đúng
  }>({ isOpen: false, date: "", employee: null });

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        label: currentWeek.add(i, "day").format("dddd"),
        date: currentWeek.add(i, "day").format("YYYY-MM-DD"),
        shortDate: currentWeek.add(i, "day").format("DD/MM"),
      })),
    [currentWeek]
  );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <SchedulingToolbar
        startDate={weekDays[0].shortDate}
        endDate={weekDays[6].shortDate}
        deptValue={filters.department}
        onPrev={() => setCurrentWeek((prev) => prev.subtract(1, "week"))}
        onNext={() => setCurrentWeek((prev) => prev.add(1, "week"))}
        onSearch={(val) => setFilters({ ...filters, search: val })}
        onDeptChange={(val) =>
          setFilters({ ...filters, department: String(val) })
        }
      />

      <SchedulingTable
        employees={employees}
        weekDays={weekDays}
        employeeShifts={employeeShifts}
        onCellClick={(emp, date) =>
          setModalConfig({ isOpen: true, employee: emp, date })
        }
      />

      {modalConfig.isOpen && (
        <ScheduleModal
          isOpen={modalConfig.isOpen}
          isAssigning={isAssigning}
          onClose={() =>
            setModalConfig({ ...modalConfig, isOpen: false, employee: null })
          }
          selectedDate={modalConfig.date}
          employee={modalConfig.employee}
          currentShifts={employeeShifts.filter(s => s.user_id === modalConfig.employee?.id && s.target_date === modalConfig.date)}
          onSave={(data: any) => {
            if (!modalConfig.employee) return;

            const allUserIds = [
              modalConfig.employee.id,
              ...data.otherEmployees,
            ];

            allUserIds.forEach((userId) => {
              data.selectedShifts.forEach((shiftId: number) => {
                assignShift({
                  user_id: userId,
                  shift_id: shiftId,
                  day_of_week: data.repeatDays.includes(
                    dayjs(modalConfig.date).day()
                  )
                    ? dayjs(modalConfig.date).day()
                    : data.repeatDays[0],
                  applicable_from: data.applicable_from,
                  applicable_to: data.applicable_to,
                });
              });
            });
            setModalConfig({ ...modalConfig, isOpen: false, employee: null });
          }}
        />
      )}
    </div>
  );
};
