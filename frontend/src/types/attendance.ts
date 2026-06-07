export interface AttendanceRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  department: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'present' | 'late' | 'half_day' | 'absent';
  notes?: string;
}

export interface AttendanceFilters {
  search: string;
  date: string;
  status: string;
}

export interface AttendanceCheckData {
  user_id: number;
  type: 'check-in' | 'check-out'; // Giữ nguyên cái này là chuẩn nhất
  device_info: string;
  shift_id: number;
  location_id: number;
  // Đã loại bỏ: late_minutes, early_leave_minutes, total_work_hours, status
}

export interface AttendanceCheckPayload {
  data: AttendanceCheckData;
  current_lng: number;
  current_lat: number;
}

export interface AttendanceResponse {
  message: string;
  log_id: number;
  status: 'success' | 'error'; // Định nghĩa rõ status trả về để dễ xử lý logic
  // Nếu BE trả về thêm thông tin sau khi tính toán, bác có thể thêm vào đây:
  details?: {
    late_minutes?: number;
    early_leave_minutes?: number;
    status_display?: string;
  };
}