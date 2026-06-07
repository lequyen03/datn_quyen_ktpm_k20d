import axiosClient from './axiosClient';
import type { AttendanceLocation, LocationPayload } from '@/types/location';

export const locationApi = {
  // Lấy danh sách địa điểm
  getLocations: async (): Promise<AttendanceLocation[]> => {
    const { data } = await axiosClient.get('/location/list');
    return data;
  },

  // Thêm địa điểm mới
  addLocation: async (payload: LocationPayload): Promise<any> => {
    const { data } = await axiosClient.post('/location/add', payload);
    return data;
  },

  // Cập nhật địa điểm (PUT /location/update/{id})
  updateLocation: async (id: number, payload: LocationPayload): Promise<any> => {
    const { data } = await axiosClient.put(`/location/update/${id}`, payload);
    return data;
  }
};