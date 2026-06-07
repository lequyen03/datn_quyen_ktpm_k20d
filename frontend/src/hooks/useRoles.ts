
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '@/api/roleApi';
import type { RoleCreatePayload } from '@/types/role';
import toast from 'react-hot-toast';

export const useRoles = () => {
  const queryClient = useQueryClient();

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: roleApi.list,
  });

  const addMutation = useMutation({
    mutationFn: roleApi.add,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Thêm nhóm quyền thành công');
    },
    onError: () => toast.error('Lỗi khi thêm nhóm quyền')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RoleCreatePayload }) =>
      roleApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Cập nhật nhóm quyền thành công');
    },
    onError: () => toast.error('Lỗi khi cập nhật nhóm quyền')
  });

  const deleteMutation = useMutation({
    mutationFn: roleApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('Xóa nhóm quyền thành công');
    },
    onError: () => toast.error('Lỗi khi xóa nhóm quyền')
  });

  return {
    roles,
    isLoading,
    addRole: addMutation.mutate,
    updateRole: updateMutation.mutate,
    deleteRole: deleteMutation.mutate,
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending
  };
};
