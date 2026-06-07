import axiosClient from "./axiosClient";
import { useAuthStore } from "@/stores/authStore";

export const aiApi = {
  /**
   * Chat stream SSE
   * Sử dụng fetch cho ReadableStream nhưng lấy cấu hình (baseURL, token) từ axiosClient 
   * để đảm bảo nhất quán với hệ thống interceptors của dự án.
   */
  chatStream: async (
    payload: { message: string; history: any[] },
    onChunk: (chunk: string) => void
  ): Promise<void> => {
    // Trích xuất baseURL và headers từ axiosClient
    const baseURL = axiosClient.defaults.baseURL || "";
    const token = (useAuthStore.getState() as any).access_token;
    
    const response = await fetch(`${baseURL}/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    if (!response.body) throw new Error("No response body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      
      // Giữ lại phần tử cuối cùng (có thể là một dòng chưa hoàn chỉnh) trong buffer
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const payload = line.slice(6);
          if (payload.trim() === "[DONE]") continue;
          
          try {
            // Giải mã JSON để lấy text nguyên vẹn (giữ 100% khoảng trắng và xuống dòng)
            const parsed = JSON.parse(payload);
            if (parsed.text) {
              onChunk(parsed.text);
            }
          } catch (e) {
            // Bỏ qua nếu dòng JSON chưa hoàn chỉnh hoặc bị lỗi
            console.error("Lỗi parse JSON stream:", e);
          }
        }
      }
    }
  },

  // Gợi ý nhận xét đánh giá
  suggestPerformanceReview: async (payload: {
    employee_name: string;
    scores: Record<string, number>;
    attendance_stats?: any;
    role?: "manager" | "self";
  }): Promise<{ suggestion: string }> => {
    const { data } = await axiosClient.post("/ai/performance/suggest", payload);
    return data;
  },

  // Phân tích insight toàn bộ kỳ đánh giá
  analyzePerformanceInsight: async (payload: {
    cycle_name: string;
    reviews_summary: any[];
  }): Promise<{ insight: string }> => {
    const { data } = await axiosClient.post("/ai/performance/insight", payload);
    return data;
  },
};
