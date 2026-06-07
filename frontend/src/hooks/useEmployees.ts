import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/api/employeeApi';
import type { CreateEmployeePayload, EmployeeFilters } from '@/types/employee';
import toast from 'react-hot-toast';

export const useEmployees = (filters: EmployeeFilters, limit: number = 50, offset: number = 0) => {
  const queryClient = useQueryClient();

  // 1. Lấy danh sách
  const { data, isLoading } = useQuery({
    queryKey: ['employees', filters, limit, offset], 
    queryFn: () => employeeApi.getEmployees(filters, limit, offset),
  });

  const employees = data?.items || [];
  const totalCount = data?.total || 0;

  // 2. Mutation thêm mới
  const addMutation = useMutation({
    mutationFn: (payload: CreateEmployeePayload) => employeeApi.addEmployee(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success('Thêm nhân viên mới thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Lỗi khi tạo nhân sự');
    }
  });

  // 3. Mutation CẬP NHẬT (MỚI)
  const updateMutation = useMutation({
    mutationFn: employeeApi.updateEmployee,
    onSuccess: () => {
      // Refresh lại danh sách để UI cập nhật data mới nhất
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      toast.success('Cập nhật nhân viên thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Lỗi khi cập nhật nhân sự');
    }
  });

  return {
    employees,
    totalCount,
    isLoading,
    // Add
    addEmployee: addMutation.mutate,
    isAdding: addMutation.isPending,
    // Update
    updateEmployee: updateMutation.mutate, // Dùng: updateEmployee({ id: 1, payload: data })
    isUpdating: updateMutation.isPending
  };
};