
import axiosClient from './axiosClient';
import type { Role, RoleCreatePayload } from '@/types/role';

export const roleApi = {
  list: async (): Promise<Role[]> => {
    const { data } = await axiosClient.get('/role/list');
    return data;
  },
  add: async (payload: RoleCreatePayload): Promise<{ id: number }> => {
    const { data } = await axiosClient.post('/role/add', payload);
    return data;
  },
  update: async (id: number, payload: RoleCreatePayload): Promise<void> => {
    await axiosClient.put(`/role/update/${id}`, payload);
  },
  delete: async (id: number): Promise<void> => {
    await axiosClient.delete(`/role/delete/${id}`);
  }
};
