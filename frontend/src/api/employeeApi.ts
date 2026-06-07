import axiosClient from './axiosClient';
import type { CreateEmployeePayload, EmployeeFilters, EmployeeListResponse } from '@/types/employee';

export const employeeApi = {
  getEmployees: async (filters: EmployeeFilters, limit: number = 50, offset: number = 0): Promise<EmployeeListResponse> => {
    const payload = {
      search_conditions: {
        ...(filters.search && { search: filters.search }),
        ...(filters.department && { department_id: filters.department }),
        ...(filters.status && { status: filters.status }),
        ...(filters.position && { position_id: Number(filters.position) }),
      },
      limit: limit,
      offset: offset
    };
    const { data } = await axiosClient.post('/users', payload);
    return data;
  },

  addEmployee: async (payload: CreateEmployeePayload): Promise<any> => {
    const { data } = await axiosClient.post('/user/add', payload);
    return data;
  },

  updateEmployee: async ({ id, payload }: { id: string | number; payload: any }) => {
    const { data } = await axiosClient.put(`/user/update/${id}`, payload);
    return data;
  }
};