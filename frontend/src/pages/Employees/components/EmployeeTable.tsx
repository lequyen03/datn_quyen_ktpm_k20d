import React, { useMemo } from "react";
import { Edit, Plus, Loader2, EyeOff, Eye } from "lucide-react";
import DataTable, { type ColumnDef } from "@/components/common/DataTable";
import { Button } from "@/components/common/Button";
import type { Employee } from "@/types/employee";
import { EmployeeDetail } from "./detail";
import { DeptManagementModal } from "./DeptManagementModal";
import { PosManagementModal } from "./PosManagementModal";
import { useAuthStore } from "@/stores/authStore";

interface EmployeeTableProps {
  data: Employee[];
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  isLoading: boolean;
  onAdd: () => void;
  onEdit: (employee: Employee) => void;
}

export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  data,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isLoading,
  onAdd,
  onEdit,
}) => {
  const { user } = useAuthStore();
  const permissions = user?.permissions || [];
  const hasPermission = (p: string) => permissions.includes(p);

  const [isDeptOpen, setIsDeptOpen] = React.useState(false);
  const [isPosOpen, setIsPosOpen] = React.useState(false);

  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      {
        id: "department",
        header: "Phòng ban",
        cell: (row) => (
          <span className="px-2 py-1 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 rounded-md text-xs font-medium">
            {row.profile.department_name}
          </span>
        ),
      },
      {
        id: "code_user",
        header: "Mã NV",
        accessorKey: "code_user",
      },
      {
        id: "full_name",
        header: "Họ và tên",
        cell: (row) => (
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {row.profile.full_name}
          </span>
        ),
      },
      {
        id: "position",
        header: "Chức vụ",
        cell: (row) => (
          <span className="text-xs text-slate-600 dark:text-slate-400 italic">
            {row.profile.position_name}
          </span>
        ),
      },
      {
        id: "phone",
        header: "Số điện thoại",
        cell: (row) => row.profile.phone,
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: (row) => {
          const statusMap = {
            active: {
              label: "Đang làm việc",
              class: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
            },
            on_leave: {
              label: "Nghỉ phép",
              class: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border-amber-200 dark:border-amber-500/30",
            },
            inactive: {
              label: "Đã nghỉ việc",
              class: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-rose-200 dark:border-rose-500/30",
            },
          };
          // Fallback về active nếu status lạ
          const status = statusMap[row.status as keyof typeof statusMap] || statusMap.active;
          return (
            <span className={`px-2.5 py-1 text-[11px] font-medium border rounded-full ${status.class}`}>
              {status.label}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: (row, { isExpanded, toggleExpand }) => (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={isExpanded ? EyeOff : Eye}
              onClick={toggleExpand}
              className={isExpanded ? "text-cyan-500 bg-cyan-500/10" : "text-slate-400 hover:text-cyan-500"}
            />
            {hasPermission("Nhân sự.Chỉnh sửa") && (
              <Button
                variant="ghost"
                size="sm"
                icon={Edit}
                onClick={() => onEdit(row)}
                className="text-slate-400 hover:text-cyan-500"
              />
            )}
          </div>
        ),
      },
    ],
    [onEdit, hasPermission]
  );

  const ActionButtons = (
    <div className="flex gap-2">
      {hasPermission("Nhân sự.Thêm mới") && (
        <Button variant="primary" icon={Plus} onClick={onAdd}>
          Thêm nhân sự
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full relative">
      <DataTable
        columns={columns}
        data={data}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        title="Danh sách Nhân sự"
        actionButtons={ActionButtons}
        renderExpandedRow={(emp) => <EmployeeDetail employee={emp} />}
      />

      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm rounded-[2rem]">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
            <span className="text-xs font-bold text-cyan-600 uppercase">
              Đang tải dữ liệu...
            </span>
          </div>
        </div>
      )}

      <DeptManagementModal isOpen={isDeptOpen} onClose={() => setIsDeptOpen(false)} />
      <PosManagementModal isOpen={isPosOpen} onClose={() => setIsPosOpen(false)} />
    </div>
  );
};
