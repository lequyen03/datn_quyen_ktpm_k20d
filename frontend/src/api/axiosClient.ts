import axios from "axios";
import { useAuthStore } from "@/stores/authStore";
import toast from "react-hot-toast";

const axiosClient = axios.create({
  baseURL: "/api", // Base URL của FastAPI
  timeout: 60000, // Tăng timeout lên 60s cho các tác vụ AI
  headers: {
    'accept': 'application/json',
  }
});

// INTERCEPTOR REQUEST: Tự động đính kèm Token
axiosClient.interceptors.request.use(
  (config) => {
    // Lấy access_token từ Zustand Store
    const token = useAuthStore.getState().access_token; 

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// INTERCEPTOR RESPONSE: Xử lý lỗi tập trung
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || "Đã có lỗi xảy ra vui lòng thử lại";
    
    // Nếu Backend báo 401 (Hết hạn hoặc sai token)
    if (error.response && error.response.status === 401) {
      toast.error("Phiên đăng nhập hết hạn");
      useAuthStore.getState().logout(); 
      window.location.href = '/login';
    } else {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;