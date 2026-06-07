import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { departmentApi } from '@/api/departmentApi';
import toast from 'react-hot-toast';
import type { DepartmentPayload } from '@/types/department';

export const useDepartments = () => {
  const queryClient = useQueryClient();

  // 1. Hook lấy danh sách với cơ chế Cache vĩnh viễn
  const { data: departments = [], isLoading, refetch } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getDepartments,
    staleTime: Infinity, // Dữ liệu sẽ không bao giờ tự động coi là "cũ", không refetch khi chuyển tab hay mount lại
    gcTime: Infinity,    // Giữ dữ liệu trong bộ nhớ đệm vĩnh viễn (trừ khi F5 trang)
    // ----------------------------
  });

  // 2. Hook thêm mới
  const addMutation = useMutation({
    mutationFn: (payload: DepartmentPayload) => departmentApi.addDepartment(payload),
    onSuccess: () => {
      // Ép buộc tải lại dữ liệu mới nhất từ server
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Thêm phòng ban thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail?.[0]?.msg || 'Lỗi khi thêm mới');
    }
  });

  // 3. Hook cập nhật
  const updateMutation = useMutation({
    mutationFn: departmentApi.updateDepartment,
    onSuccess: () => {
      // Khi cập nhật xong, invalidate sẽ ghi đè cái "staleTime: Infinity" để fetch lại 1 lần duy nhất
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Cập nhật thành công!');
    },
    onError: () => toast.error('Lỗi khi cập nhật')
  });

  // 4. Hook xóa
  const deleteMutation = useMutation({
    mutationFn: departmentApi.deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Đã xóa phòng ban!');
    },
    onError: () => toast.error('Lỗi khi xóa')
  });

  return {
    departments,
    isLoading,
    addDept: addMutation.mutate,
    isAdding: addMutation.isPending,
    updateDept: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    deleteDept: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
    refetch
  };
};