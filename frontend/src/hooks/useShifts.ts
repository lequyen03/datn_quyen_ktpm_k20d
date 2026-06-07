import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { shiftApi } from '@/api/shiftApi';
import type { ShiftPayload } from '@/types/shift';
import toast from 'react-hot-toast';

export const useShifts = () => {
  const queryClient = useQueryClient();

  // 1. Query lấy danh sách ca làm việc
  const { data: shifts = [], isLoading } = useQuery({
    queryKey: ['shifts'],
    queryFn: shiftApi.getShifts,
    staleTime: 10 * 60 * 1000, // Cache 10 phút vì ca làm việc ít thay đổi
  });

  // 2. Mutation thêm ca làm việc
  const addShiftMutation = useMutation({
    mutationFn: shiftApi.addShift,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('Tạo ca làm việc thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Lỗi khi tạo ca làm việc');
    }
  });

  // 3. Mutation cập nhật ca làm việc
  const updateShiftMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ShiftPayload }) => 
      shiftApi.updateShift(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shifts'] });
      toast.success('Cập nhật ca làm việc thành công!');
    },
    onError: () => toast.error('Lỗi khi cập nhật ca làm việc')
  });

  return {
    shifts,
    isLoading,
    addShift: addShiftMutation.mutate,
    isAdding: addShiftMutation.isPending,
    updateShift: updateShiftMutation.mutate,
    isUpdating: updateShiftMutation.isPending
  };
};