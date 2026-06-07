import { useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi } from '@/api/attendanceApi';
import toast from 'react-hot-toast';

export const useAttendance = () => {
  const queryClient = useQueryClient();

  const checkMutation = useMutation({
    mutationFn: attendanceApi.check,
    onSuccess: () => {
      // Invalidate để cập nhật lại bảng công ngay lập tức
      queryClient.invalidateQueries({ queryKey: ['employee-shifts'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-logs'] });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.detail || 'Lỗi chấm công, bác kiểm tra lại mạng/GPS';
      toast.error(msg);
    }
  });

  return {
    handleCheck: checkMutation.mutate,
    isChecking: checkMutation.isPending,
  };
};