export interface AttendanceLog {
  id: number;
  user_id: number;
  check_time: string; // ISO String
  type: 'Check-in' | 'Check-out';
  device_info: string;
  shift_id: number;
  late_minutes: number;
  early_leave_minutes: number;
  total_work_hours: number;
  status: string; // "Late", "On time"...
  location_id: number;
  location_name: string;
}

export interface EmployeeShift {
  id: number;
  user_id: number;
  code_user: string;
  full_name: string;
  shift_id: number;
  name: string;
  start_time: string;
  end_time: string;
  min_checkin_before: string; // Trường này data mới có
  max_checkout_after: string; // Trường này data mới có
  target_date: string;
  day_of_week: number;
  applicable_from: string;
  applicable_to: string;
  display_status: string;
  is_absent: boolean;
  is_leave: boolean;
  leave: any | null; // Data mới có
  attendance_log: AttendanceLog[]; // TRƯỜNG QUAN TRỌNG NHẤT BÁC THIẾU
}

export interface EmployeeShiftPayload {
  user_id: number;
  shift_id: number;
  day_of_week: number;
  applicable_from: string;
  applicable_to: string;
}

export interface EmployeeShiftFilters {
  start_date: string;
  end_date: string;
  [key: string]: any; // Cho cái additionalProp1 trong CURL của bác
}