import { useQuery} from '@tanstack/react-query';
import { permissionApi } from '@/api/permissionApi'; // Cái này quan trọng nhất
import { useAuthStore } from '@/stores/authStore';

export const usePermissions = () => {

  // 1. Hook lấy cây quyền hạn
  const { data: permissionTree = [], isLoading: isLoadingTree } = useQuery({
    queryKey: ['permission-tree'],
    queryFn: permissionApi.getPermissionTree, 
    staleTime: Infinity, // Giữ data "tươi" vĩnh viễn trong cache
    gcTime: 1000 * 60 * 60, // Giữ trong bộ nhớ 1 tiếng
  });

  return {
    permissionTree,
    isLoadingTree,
  };
};

export const useHasPermission = (id: string | number) => {
  const user = useAuthStore((state) => state.user);
  
  // Nếu chưa login hoặc data_user chưa có permissions thì cook
  if (!user || !user.permissions) return false;
  
  // Check thẳng ID/Code trong mảng
  return (user.permissions as any[]).includes(id);
};