export interface EmployeeEvaluation {
  id: string;
  employeeCode: string;
  fullName: string;
  department: string;
  position: string;
  status: 'pending' | 'reviewing' | 'completed';
  metrics: Metric[];
  aiFeedbackSummary?: string;
}

export interface Metric {
  subject: string; // Tên tiêu chí
  selfScore: number; // Điểm tự đánh giá
  managerScore: number; // Điểm sếp đánh giá
  fullMark: number; // Điểm tối đa (thường là 5)
}

export interface ReviewCycle {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  progress: number;
  status: 'draft' | 'active' | 'closed' | 'open';
  type?: string;
  description?: string;
}

export interface PerformanceReview {
  id: number;
  cycle_id: number;
  user_id: number;
  full_name: string;
  employee_code: string;
  department_name: string;
  self_score?: number;
  manager_score?: number;
  final_score?: number;
  comments?: string;
  self_comment?: string;
  criteria_scores?: Record<string, number>;
  ai_suggestion?: string;
  status: 'draft' | 'submitted' | 'reviewed' | 'finalized';
  created_at: string;
  submitted_at?: string;
  reviewed_at?: string;
}