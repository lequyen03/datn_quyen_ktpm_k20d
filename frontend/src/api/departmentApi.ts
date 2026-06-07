import type { Department, DepartmentPayload } from '@/types/department';
import axiosClient from './axiosClient';


export const departmentApi = {
  getDepartments: async (): Promise<Department[]> => {
    // Không cần baseURL, không cần headers Authorization, axiosClient tự lo hết!
    const { data } = await axiosClient.get('/departments');
    return data;
  },

  // Thêm mới
  addDepartment: async (payload: DepartmentPayload): Promise<any> => {
    const { data } = await axiosClient.post(`/department/add`, payload);
    return data;
  },

  // Cập nhật
  updateDepartment: async (payload: DepartmentPayload): Promise<any> => {
    const { data } = await axiosClient.put(`/department/update`, payload);
    return data;
  },

  // Xóa (Dùng query param dept_id theo curl của bác)
  deleteDepartment: async (deptId: number): Promise<any> => {
    const { data } = await axiosClient.delete(`/department/delete`, {
      params: { dept_id: deptId }
    });
    return data;
  }
};