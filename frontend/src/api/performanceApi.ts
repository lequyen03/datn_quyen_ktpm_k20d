import axiosClient from "./axiosClient";
import type { EmployeeEvaluation, ReviewCycle, PerformanceReview } from "@/types/performance";

export const performanceApi = {
  // Lấy danh sách chu kỳ đánh giá
  getCycles: async (): Promise<ReviewCycle[]> => {
    const response = await axiosClient.get("/performance/cycles");
    return response.data;
  },

  // Lấy danh sách phiếu đánh giá của một chu kỳ
  getReviews: async (cycleId: number): Promise<PerformanceReview[]> => {
    const response = await axiosClient.get(`/performance/cycles/${cycleId}/reviews`);
    return response.data;
  },

  // Tạo chu kỳ đánh giá mới
  createCycle: async (data: any): Promise<number> => {
    const response = await axiosClient.post("/performance/cycles", data);
    return response.data;
  },

  // Cập nhật phiếu đánh giá
  updateReview: async (reviewId: number, data: any): Promise<any> => {
    const response = await axiosClient.put(`/performance/reviews/${reviewId}`, data);
    return response.data;
  },

  // Lấy thống kê đánh giá của nhân viên
  getReviewStats: async (userId: number, startDate: string, endDate: string): Promise<any> => {
    const response = await axiosClient.get(`/performance/reviews/${userId}/stats`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data;
  },

  // Giữ lại hàm cũ cho UI nếu cần (sẽ sớm thay thế bằng reviews thực)
  getEvaluations: async (): Promise<EmployeeEvaluation[]> => {
    // Tạm thời trả về mảng rỗng hoặc logic cũ để không làm crash UI
    return [];
  }
};