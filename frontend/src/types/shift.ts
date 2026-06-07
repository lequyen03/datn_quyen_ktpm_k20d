export interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  min_checkin_before: string;
  max_checkout_after: string;
  is_active: boolean;
  work_coefficient?: number;
}

export interface ShiftPayload {
  name: string;
  start_time: string;
  end_time: string;
  min_checkin_before: string;
  max_checkout_after: string;
  is_active: boolean;
  work_coefficient?: number;
}