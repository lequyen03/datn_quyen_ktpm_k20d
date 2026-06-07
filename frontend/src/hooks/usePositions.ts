import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { positionApi } from '@/api/positionApi';
import toast from 'react-hot-toast';

export const usePositions = () => {
  const queryClient = useQueryClient();

  // 1. Lấy danh sách (Cache vĩnh viễn giống như Department)
  const { data: positions = [], isLoading } = useQuery({
    queryKey: ['positions'],
    queryFn: positionApi.getPositions,
    staleTime: Infinity,
  });

  // 2. Mutation: Thêm mới
  const addMutation = useMutation({
    mutationFn: positionApi.addPosition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('Thêm chức vụ thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Lỗi khi thêm chức vụ');
    }
  });

  // 3. Mutation: Cập nhật
  const updateMutation = useMutation({
    mutationFn: positionApi.updatePosition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('Cập nhật chức vụ thành công!');
    },
    onError: () => toast.error('Lỗi khi cập nhật chức vụ')
  });

  // 4. Mutation: Xóa
  const deleteMutation = useMutation({
    mutationFn: positionApi.deletePosition,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      toast.success('Đã xóa chức vụ!');
    },
    onError: () => toast.error('Không thể xóa chức vụ này (có thể đang có nhân sự đảm nhiệm)')
  });

  return {
    positions,
    isLoading,
    addPos: addMutation.mutate,
    isAdding: addMutation.isPending,
    updatePos: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
    deletePos: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending
  };
};