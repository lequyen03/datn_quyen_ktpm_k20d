export interface AttendanceLocation {
  id: number;
  name: string;
  address: string;
  longitude: number;
  latitude: number;
  radius_meters: number;
  is_active: boolean;
}

// Payload dùng để gửi lên (Add/Update)
export interface LocationPayload {
  name: string;
  address: string;
  longitude: number;
  latitude: number;
  radius_meters: number;
  is_active: boolean;
}