import axiosClient from './axiosClient';
import type { Position, PositionPayload } from '@/types/position';

export const positionApi = {
  // GET: Lấy danh sách chức vụ
  getPositions: async (): Promise<Position[]> => {
    const { data } = await axiosClient.get('/positions');
    return data;
  },

  // POST: Thêm chức vụ mới
  addPosition: async (payload: PositionPayload): Promise<any> => {
    const { data } = await axiosClient.post('/position/add', payload);
    return data;
  },

  // PUT: Cập nhật chức vụ
  updatePosition: async (payload: PositionPayload): Promise<any> => {
    const { data } = await axiosClient.put('/position/update', payload);
    return data;
  },

  // DELETE: Xóa chức vụ (Dùng query param pos_id)
  deletePosition: async (pos_id: number): Promise<any> => {
    const { data } = await axiosClient.delete('/position/delete', {
      params: { pos_id }
    });
    return data;
  }
};