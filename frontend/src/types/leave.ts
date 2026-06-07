export interface LeaveType {
  id: number;
  name: string;
  is_paid: boolean;
  max_days_per_year: number;
}

export interface LeaveRequest {
  id: number;
  user_id: number;
  employee_name?: string;
  employee_code?: string;
  department_name?: string;
  position_name?: string;
  type_id: number;
  type_name?: string;
  start_date: string;
  end_date: string;
  start_period: 'All Day' | 'Morning' | 'Afternoon';
  end_period: 'All Day' | 'Morning' | 'Afternoon';
  total_days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approved_by?: number;
  approval_note?: string;
}
