import { useState, useCallback } from 'react';
import leaveApi from '@/api/leaveApi';
import type { LeaveRequest, LeaveType } from '@/types/leave';
import { toast } from 'react-hot-toast';

export const useLeaveRequests = (isManager: boolean) => {
  const [data, setData] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLeaveTypes = useCallback(async () => {
    try {
      const response = await leaveApi.getAllLeaveTypes();
      setLeaveTypes(response.data);
    } catch (error) {
      toast.error("Không thể tải danh sách loại nghỉ phép");
    }
  }, []);

  const fetchMyStats = useCallback(async (year?: number) => {
    try {
      const response = await leaveApi.getMyStats(year);
      return response.data;
    } catch (error) {
      console.error("Lỗi lấy thống kê nghỉ phép:", error);
      return [];
    }
  }, []);

  const fetchData = useCallback(async (params?: any) => {
    try {
      setLoading(true);
      const response = isManager 
        ? await leaveApi.getAllRequests(params) 
        : await leaveApi.getMyRequests(params);
      setData(response.data);
    } catch (error) {
      toast.error("Không thể tải danh sách đơn từ");
    } finally {
      setLoading(false);
    }
  }, [isManager]);

  const approveRequest = async (id: number, status: 'approved' | 'rejected', approvalNote?: string) => {
    try {
      await leaveApi.approveRequest(id, status, approvalNote);
      toast.success(status === 'approved' ? "Đã duyệt đơn" : "Đã từ chối đơn");
      await fetchData();
      return true;
    } catch (error) {
      toast.error("Thao tác thất bại");
      return false;
    }
  };

  const createRequest = async (requestData: Partial<LeaveRequest>) => {
    try {
      await leaveApi.addRequest(requestData);
      toast.success("Tạo đơn thành công");
      await fetchData();
      return true;
    } catch (error) {
      toast.error("Không thể tạo đơn");
      return false;
    }
  };

  return {
    data,
    leaveTypes,
    loading,
    fetchData,
    fetchLeaveTypes,
    fetchMyStats,
    approveRequest,
    createRequest
  };
};
