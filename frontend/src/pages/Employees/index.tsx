import React, { useState } from "react";
import { useEmployees } from "@/hooks/useEmployees";
import { FilterPanel } from "@/components/common/FilterPanel";
import { EmployeeFilter } from "./components/EmployeeFilter";
import { EmployeeTable } from "./components/EmployeeTable";
import type { Employee, EmployeeFilters } from "@/types/employee";
import { AddEmployeeModal } from "./components/AddEmployeeModal";
import { useAuthStore } from "@/stores/authStore";
import { PersonalProfile } from "./components/PersonalProfile";

const EmployeesPage: React.FC = () => {
  const { hasPermission } = useAuthStore();
  const isManager = hasPermission("Nhân sự.Xem toàn bộ");

  const [filters, setFilters] = useState<EmployeeFilters>({ 
    search: '', 
    department: '', 
    status: 'active' ,
    position: ''
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const { 
    employees, 
    totalCount,
    isLoading, 
    addEmployee, 
    isAdding, 
    updateEmployee, 
    isUpdating     
  } = useEmployees(filters, pageSize, (page - 1) * pageSize);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const handleFilterChange = (key: keyof EmployeeFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', department: '', status: 'active', position: '' });
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingEmployee(null);
  };

  // NẾU LÀ NHÂN VIÊN (Không có quyền Xem toàn bộ)
  if (!isManager) {
    return (
      <div className="absolute inset-0 overflow-y-auto bg-slate-50/50 dark:bg-transparent custom-scrollbar">
        <PersonalProfile />
      </div>
    );
  }

  // NẾU LÀ QUẢN LÝ
  return (
    <div className="flex flex-col lg:flex-row gap-6 absolute inset-4 md:inset-6">
      <FilterPanel onClear={clearFilters}>
        <EmployeeFilter filters={filters} onChange={handleFilterChange} />
      </FilterPanel>

      <EmployeeTable 
        data={employees} 
        total={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        isLoading={isLoading} 
        onAdd={() => {
          setEditingEmployee(null);
          setIsModalOpen(true);
        }}
        onEdit={handleEditEmployee} 
      />

      <AddEmployeeModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal}
        isLoading={editingEmployee ? isUpdating : isAdding}
        initialData={editingEmployee} 
        onSuccess={(data) => {
          if (editingEmployee) {
            updateEmployee(
              { id: editingEmployee.id, payload: data },
              { onSuccess: handleCloseModal }
            );
          } else {
            addEmployee(data, {
              onSuccess: handleCloseModal
            });
          }
        }}
      />
    </div>
  );
};

export default EmployeesPage;