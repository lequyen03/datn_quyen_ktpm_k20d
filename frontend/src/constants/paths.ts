// src/constants/paths.ts

// Đường dẫn chính cho Admin
export const ADMIN_PATH = '/dashboard';

// Đường dẫn chính cho Mobile
export const MOBILE_PATH = '/check-in';

// Chi tiết các trang con
export const PATHS = {
  // Admin Routes
  DASHBOARD: ADMIN_PATH,
  EMPLOYEES: `${ADMIN_PATH}/employees`,
  ATTENDANCE_MANAGEMENT: `${ADMIN_PATH}/attendance`,
  PAYROLL: `${ADMIN_PATH}/payroll`,
  PERFORMANCE: `${ADMIN_PATH}/performance`,
  AI_ASSISTANT: `${ADMIN_PATH}/ai-assistant`,
  AI_DOCUMENTS: `${ADMIN_PATH}/ai-documents`,
  LEAVE_REQUESTS: `${ADMIN_PATH}/leave-requests`,
  ROLES: `${ADMIN_PATH}/roles`,

  // Mobile Routes
  MOBILE_CHECKIN: MOBILE_PATH,
  MY_PAYROLL: `${MOBILE_PATH}/my-payroll`,
  
  // Chung
  LOGIN: '/login',
};