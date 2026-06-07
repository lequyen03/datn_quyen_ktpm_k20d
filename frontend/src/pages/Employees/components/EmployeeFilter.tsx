import React, { useState } from "react";
import { Briefcase, Search, UserCheck } from "lucide-react";
import { SelectField } from "@/components/common/SelectField";
import { InputField } from "@/components/common/InputField";
import { useDepartments } from "@/hooks/useDepartments";
import type { EmployeeFilters } from "@/types/employee";
import { usePositions } from "@/hooks/usePositions";
import { PosManagementModal } from "./PosManagementModal";
import { DeptManagementModal } from "./DeptManagementModal";

interface Props {
  filters: EmployeeFilters;
  onChange: (key: keyof EmployeeFilters, value: string) => void;
}

export const EmployeeFilter: React.FC<Props> = ({ filters, onChange }) => {
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);

  const { departments } = useDepartments();
  const { positions } = usePositions();

  // Chuyển dữ liệu từ API sang định dạng cho SelectField
  const departmentOptions = departments.map((d) => ({
    id: d.id, // hoặc d.name tùy cách bác lọc ở Backend
    name: d.name,
  }));

  const positionOptions = positions.map((p) => ({ id: p.id, name: p.name }));

  return (
    <div className="space-y-5">
      <InputField
        label="Tìm kiếm"
        icon={Search}
        value={filters.search}
        onChange={(e) => onChange("search", e.target.value)}
        placeholder="Mã NV, Tên..."
      />

      {/* 2. Dùng SelectField "hàng hiệu" của bác cho Phòng ban */}
      <SelectField
        id="filter-department" // ID này dùng để Zustand lưu trạng thái thu gọn
        label="Phòng ban"
        showSettings={true} // Hiện icon cài đặt
        onSettingsClick={() => setIsDeptModalOpen(true)} // Mở modal quản lý khi click icon
        options={departmentOptions}
        value={filters.department || ""}
        onChange={(val) => onChange("department", String(val))}
        placeholder="-- Tất cả phòng ban --"
      />

      <SelectField
        id="filter-position"
        label="Vị trí / Chức vụ"
        icon={<Briefcase className="w-4 h-4" />}
        showSettings={true}
        onSettingsClick={() => setIsPosModalOpen(true)}
        options={positionOptions}
        value={filters.position || ""}
        onChange={(val) => onChange("position", String(val))}
        placeholder="-- Tất cả vị trí --"
      />

      {/* 3. Dùng SelectField cho Trạng thái */}
      <SelectField
        id="emp-filter-status" // ID bắt buộc
        label="Trạng thái"
        icon={<UserCheck className="w-4 h-4" />}
        options={[
          { id: "active", name: "Đang làm việc" },
          // { id: "on_leave", name: "Nghỉ chế độ" },
          { id: "inactive", name: "Đã nghỉ việc" },
        ]}
        value={filters.status || ""}
        onChange={(val) => onChange("status", String(val))}
        placeholder="-- Tất cả trạng thái --"
      />

      <DeptManagementModal
        isOpen={isDeptModalOpen}
        onClose={() => setIsDeptModalOpen(false)}
      />

      <PosManagementModal
        isOpen={isPosModalOpen}
        onClose={() => setIsPosModalOpen(false)}
      />
    </div>
  );
};
