export interface Position {
  id: number;
  name: string;
  base_salary: number;
  description: string;
}

// Dùng cho cả Add và Update vì BE yêu cầu gửi cả ID (Add gửi 0, Update gửi ID thật)
export interface PositionPayload {
  id: number;
  name: string;
  base_salary: number;
  description: string;
}