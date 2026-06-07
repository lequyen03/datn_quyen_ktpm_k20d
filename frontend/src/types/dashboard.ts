export type TimeRange = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_quarter' | 'this_year';

export interface DashboardStats {
  totalEmployees: number;
  newEmployees: number;
  totalManDays: number; // Tổng công
  attendanceRate: number;
  estimatedPayroll: number; // Quỹ lương dự trù
  payrollVariance: number; // Biến động lương so với kỳ trước (%)
  pendingLeaves: number;
  aiResolvedQueries: number;
}

export interface PayrollTrend {
  month: string;
  amount: number;
}

export interface AttendanceSummary {
  present: number;
  halfDay: number;
  absent: number;
}

export interface DashboardData {
  stats: DashboardStats;
  attendanceSummary: AttendanceSummary;
  payrollTrend: PayrollTrend[]; // Dữ liệu vẽ biểu đồ lương
}