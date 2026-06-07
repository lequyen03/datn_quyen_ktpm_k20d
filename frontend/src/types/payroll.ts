export interface PayrollRecord {
  id: string;
  month: string;
  employeeCode: string;
  fullName: string;
  department: string;
  baseSalary: number;         // Lương cơ bản
  standardDays: number;       // Ngày công chuẩn của tháng
  actualDays: number;         // Ngày công thực tế (lấy từ module chấm công)
  allowance: number;          // Phụ cấp
  allowanceDetails?: Record<string, number>; // Chi tiết phụ cấp
  deduction: number;          // Khấu trừ (đi muộn, phạt...)
  taxAndInsurance: number;    // Thuế & Bảo hiểm
  netSalary: number;          // Thực lĩnh
  status: 'draft' | 'approved' | 'paid';
}

export interface PayrollFilters {
  search: string;
  month: string; // Định dạng YYYY-MM
  department: string;
  status: string;
}