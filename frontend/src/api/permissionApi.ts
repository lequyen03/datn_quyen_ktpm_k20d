import { useAuthStore } from "@/stores/authStore";
import axiosClient from "./axiosClient";
import type { PermissionGroup } from "@/types/permission";

export const permissionApi = {
  // Lấy cây danh sách quyền hạn
  getPermissionTree: async (): Promise<PermissionGroup[]> => {
    const { data } = await axiosClient.get('/permissions/tree');
    return data;
  },


};


export const useHasPermission = (permissionCode: string) => {
  const user = useAuthStore((state) => state.user);
  
  // Nếu chưa đăng nhập hoặc không có mảng permissions thì cook luôn
  if (!user || !user.permissions) return false;
  
  return user.permissions.includes(permissionCode);
};