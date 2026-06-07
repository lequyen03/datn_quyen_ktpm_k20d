export interface AllowanceType {
  id: number;
  name: string;
  description: string | null;
  is_taxable: boolean;
}

export interface PositionAllowance {
  id: number;
  position_id: number;
  allowance_id: number;
  amount: number;
  allowance_name: string;
}

export interface SetPositionAllowanceItem {
  allowance_id: number;
  amount: number;
}
