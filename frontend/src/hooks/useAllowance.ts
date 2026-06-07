import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { allowanceApi } from "../api/allowanceApi";
import type { AllowanceType, SetPositionAllowanceItem } from "../types/allowance";
import toast from "react-hot-toast";

export const useAllowanceTypes = (search?: string) => {
  return useQuery({
    queryKey: ["allowanceTypes", search],
    queryFn: () => allowanceApi.getAllowanceTypes(search),
  });
};

export const usePositionAllowances = (positionId: number | null) => {
  return useQuery({
    queryKey: ["positionAllowances", positionId],
    queryFn: () => positionId ? allowanceApi.getPositionAllowances(positionId) : Promise.resolve([]),
    enabled: !!positionId,
  });
};

export const useAllowanceMutation = () => {
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: (data: Omit<AllowanceType, "id">) => allowanceApi.addAllowanceType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allowanceTypes"] });
      toast.success("Đã thêm loại phụ cấp");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Omit<AllowanceType, "id"> }) => 
      allowanceApi.updateAllowanceType(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allowanceTypes"] });
      toast.success("Đã cập nhật phụ cấp");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => allowanceApi.deleteAllowanceType(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allowanceTypes"] });
      toast.success("Đã xóa phụ cấp");
    }
  });

  const setPositionAllowancesMutation = useMutation({
    mutationFn: ({ positionId, allowances }: { positionId: number, allowances: SetPositionAllowanceItem[] }) =>
      allowanceApi.setPositionAllowances(positionId, allowances),
    onSuccess: (_, { positionId }) => {
      queryClient.invalidateQueries({ queryKey: ["positionAllowances", positionId] });
      toast.success("Đã lưu cấu hình phụ cấp cho chức vụ");
    }
  });

  return {
    addAllowanceType: addMutation.mutateAsync,
    updateAllowanceType: updateMutation.mutateAsync,
    deleteAllowanceType: deleteMutation.mutateAsync,
    setPositionAllowances: setPositionAllowancesMutation.mutateAsync,
    isSetting: setPositionAllowancesMutation.isPending
  };
};
