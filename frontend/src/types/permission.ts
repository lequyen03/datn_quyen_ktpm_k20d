export interface Permission {
  id: number;
  name: string;
  code: string;
}

export interface PermissionGroup {
  group_name: string;
  permissions: Permission[]; // Đây chính là cái mảng permissions mà bác cần
}