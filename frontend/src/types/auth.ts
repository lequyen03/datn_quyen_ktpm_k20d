// src/types/auth.ts
export interface User {
  id: string | number;
  username?: string;
  full_name?: string;
  code_user?: string;
  email?: string;
  phone?: string;
  role_id?: number;
  role_name?: string;
  avatar?: string;
  permissions?: string[];
  department_name?: string;
  position_name?: string;
  joining_date?: string;
  contract_types?: string;
  address?: string;
  citizen_id?: string;
  bank_account?: string;
}

export interface AuthState {
  access_token: string | null;
  user: User | null;
  setAuth: (user: User, access_token: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}