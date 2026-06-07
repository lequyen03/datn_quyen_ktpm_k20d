import axiosClient from './axiosClient';
import type { Shift, ShiftPayload } from '@/types/shift';

export const shiftApi = {
  // Lấy danh sách ca làm việc
  getShifts: async (): Promise<Shift[]> => {
    const { data } = await axiosClient.get('/shift/list');
    return data;
  },

  // Thêm ca làm việc mới
  addShift: async (payload: ShiftPayload): Promise<any> => {
    const { data } = await axiosClient.post('/shift/add', payload);
    return data;
  },

  // Cập nhật ca làm việc (PUT /shift/update/{id})
  updateShift: async (id: number, payload: ShiftPayload): Promise<any> => {
    const { data } = await axiosClient.put(`/shift/update/${id}`, payload);
    return data;
  }
};