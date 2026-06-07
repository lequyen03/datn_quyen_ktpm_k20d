import axiosClient from "./axiosClient";
import type { AllowanceType, PositionAllowance, SetPositionAllowanceItem } from "../types/allowance";

export const allowanceApi = {
  getAllowanceTypes: async (search?: string): Promise<AllowanceType[]> => {
    const response = await axiosClient.get("/allowances/types", { params: { search } });
    return response.data;
  },
  
  addAllowanceType: async (data: Omit<AllowanceType, "id">) => {
    const response = await axiosClient.post("/allowances/types/add", data);
    return response.data;
  },
  
  updateAllowanceType: async (id: number, data: Omit<AllowanceType, "id">) => {
    const response = await axiosClient.put(`/allowances/types/update/${id}`, data);
    return response.data;
  },
  
  deleteAllowanceType: async (id: number) => {
    const response = await axiosClient.delete(`/allowances/types/delete/${id}`);
    return response.data;
  },
  
  getPositionAllowances: async (positionId: number): Promise<PositionAllowance[]> => {
    const response = await axiosClient.get(`/allowances/position/${positionId}`);
    return response.data;
  },
  
  setPositionAllowances: async (positionId: number, allowances: SetPositionAllowanceItem[]) => {
    const response = await axiosClient.post(`/allowances/position/${positionId}/set`, { allowances });
    return response.data;
  }
};
