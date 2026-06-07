import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { locationApi } from '@/api/locationApi';
import type { LocationPayload } from '@/types/location';
import toast from 'react-hot-toast';

export const useLocations = () => {
  const queryClient = useQueryClient();

  // 1. Query lấy danh sách địa điểm
  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['locations'],
    queryFn: locationApi.getLocations,
    staleTime: Infinity, // Dữ liệu không bao giờ cũ
    gcTime: 50 * 60 * 1000,
  });

  // 2. Mutation thêm địa điểm
  const addMutation = useMutation({
    mutationFn: locationApi.addLocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      toast.success('Thêm địa điểm thành công!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Lỗi khi thêm địa điểm');
    }
  });

  // 3. Mutation cập nhật địa điểm
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LocationPayload }) => 
      locationApi.updateLocation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] });
      toast.success('Cập nhật địa điểm thành công!');
    },
    onError: () => toast.error('Lỗi khi cập nhật địa điểm')
  });

  return {
    locations,
    isLoading,
    addLocation: addMutation.mutate,
    isAdding: addMutation.isPending,
    updateLocation: updateMutation.mutate,
    isUpdating: updateMutation.isPending
  };
};