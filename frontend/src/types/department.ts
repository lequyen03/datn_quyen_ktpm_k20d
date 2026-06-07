export interface Department {
  id: number;
  name: string;
  parent_id: number | null;
  manager_id: number | null;
  created_at?: string;
}

// Type cho payload gửi lên khi thêm/sửa (thường id = 0 hoặc bỏ trống nếu DB tự tăng)
export type DepartmentPayload = Omit<Department, 'created_at'> & {
  created_at?: string;
};