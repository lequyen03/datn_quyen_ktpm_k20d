import axiosClient from './axiosClient';
import type { EmployeeShift, EmployeeShiftPayload, EmployeeShiftFilters } from '@/types/employeeShift';

export const employeeShiftApi = {
  // Lấy danh sách phân ca (POST với Query Params)
  list: async (filters: EmployeeShiftFilters): Promise<EmployeeShift[]> => {
    const { start_date, end_date, ...body } = filters;
    const { data } = await axiosClient.post('/employee-shift/list', body, {
      params: { start_date, end_date }
    });
    return data;
  },

  // Thêm phân ca mới
  add: async (payload: EmployeeShiftPayload) => {
    const { data } = await axiosClient.post('/employee-shift/add', payload);
    return data;
  },

  // Cập nhật phân ca
  update: async (id: number, payload: EmployeeShiftPayload) => {
    const { data } = await axiosClient.put(`/employee-shift/update/${id}`, payload);
    return data;
  },

  // Xóa phân ca
  delete: async (id: number) => {
    const { data } = await axiosClient.delete(`/employee-shift/delete/${id}`);
    return data;
  }
};