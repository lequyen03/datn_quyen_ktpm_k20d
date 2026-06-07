import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeShiftApi } from '@/api/employeeShiftApi';
import type { EmployeeShiftPayload, EmployeeShiftFilters } from '@/types/employeeShift';
import toast from 'react-hot-toast';

export const useEmployeeShifts = (filters: EmployeeShiftFilters) => {
  const queryClient = useQueryClient();

  // 1. Lấy danh sách phân ca
  const { data: employeeShifts = [], isLoading } = useQuery({
    queryKey: ['employee-shifts', filters],
    queryFn: () => employeeShiftApi.list(filters),
  });

  // 2. Mutation Thêm
  const addMutation = useMutation({
    mutationFn: employeeShiftApi.add,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-shifts'] });
      toast.success('Phân ca thành công!');
    },
    onError: () => toast.error('Lỗi khi phân ca nhân viên')
  });

  // 3. Mutation Cập nhật
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: EmployeeShiftPayload }) =>
      employeeShiftApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-shifts'] });
      toast.success('Cập nhật phân ca thành công!');
    },
    onError: () => toast.error('Lỗi khi cập nhật phân ca')
  });

  // 4. Mutation Xóa
  const deleteMutation = useMutation({
    mutationFn: employeeShiftApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-shifts'] });
      toast.success('Đã xóa phân ca!');
    },
    onError: () => toast.error('Lỗi khi xóa phân ca')
  });

  return {
    employeeShifts,
    isLoading,
    assignShift: addMutation.mutate,
    isAssigning: addMutation.isPending,
    updateAssign: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    removeAssign: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending
  };
};