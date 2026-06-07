import axiosClient from './axiosClient';
import type { LeaveType, LeaveRequest } from '@/types/leave';

const leaveApi = {
  // Loại nghỉ phép
  getAllLeaveTypes: () => axiosClient.get<LeaveType[]>('/leave-types/all'),
  
  // Đơn từ
  getAllRequests: (params?: any) => axiosClient.get<LeaveRequest[]>('/requests/all', { params }),
  getMyRequests: (params?: any) => axiosClient.get<LeaveRequest[]>('/requests/me', { params }),
  addRequest: (data: Partial<LeaveRequest>) => axiosClient.post('/requests/add', data),
  approveRequest: (leaveId: number, status: 'approved' | 'rejected', approvalNote?: string) => 
    axiosClient.post(`/requests/approve/${leaveId}?status=${status}${approvalNote ? `&approval_note=${approvalNote}` : ''}`),
  getMyStats: (year?: number) => axiosClient.get<any[]>('/requests/my-stats', { params: { year } }),
};

export default leaveApi;
