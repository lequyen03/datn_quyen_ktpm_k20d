// @/types/employee.ts

export interface Permission {
  id: number;
  name: string;
  code: string;
}

export interface EmployeeProfile {
  full_name: string;
  phone: string;
  address: string;
  citizen_id: string;
  bank_account: string;
  contract_types: string;
  joining_date: string; // Thêm trường này
  position_id: number;
  position_name: string; // Trường mới xịn xò
  department_id: number;
  department_name: string;
}

// Đây là Interface khớp với JSON BE trả về
export interface Employee {
  id: number; // ID là số
  username: string;
  email: string;
  status: string;
  created_at: string;
  code_user: string;
  role_id?: number;
  role_name?: string;
  profile: EmployeeProfile;
  permissions: Permission[]; // BE trả về mảng object quyền
}

// Interface cho bộ lọc
export interface EmployeeFilters {
  search?: string;     // Thêm dấu ?
  department?: string;
  status?: string;
  position?: string;
}

// Payload dùng cho POST (Thêm mới/Cập nhật)
export interface CreateEmployeePayload {
  username: string;
  password?: string;
  email: string;
  code_user: string;
  role_id?: number;
  profile: EmployeeProfile;
  permission_ids: number[]; // Khi gửi lên chỉ gửi mảng ID số
}

export interface EmployeeListResponse {
  items: Employee[];
  total: number;
}