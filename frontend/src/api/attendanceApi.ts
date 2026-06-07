import axiosClient from './axiosClient';
import type { AttendanceCheckPayload, AttendanceResponse } from '@/types/attendance';

export const attendanceApi = {
  check: async (payload: AttendanceCheckPayload): Promise<AttendanceResponse> => {
    const { data } = await axiosClient.post('/attendance/check', payload);
    return data;
  },
};