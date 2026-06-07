import React, { useState, useEffect } from "react";
import { useAllowanceTypes, usePositionAllowances, useAllowanceMutation } from "@/hooks/useAllowance";
import { PortalModal } from "@/components/common/PortalModal";
import { Button } from "@/components/common/Button";
import { Plus, Trash2, Save, AlertCircle } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  positionId: number | null;
  positionName: string;
}

export const PositionAllowanceSubModal: React.FC<Props> = ({ isOpen, onClose, positionId, positionName }) => {
  const { data: allTypes = [] } = useAllowanceTypes();
  const { data: currentAllowances = [] } = usePositionAllowances(positionId);
  const { setPositionAllowances, isSetting } = useAllowanceMutation();

  const [selectedItems, setSelectedItems] = useState<{ allowance_id: number; amount: number }[]>([]);

  useEffect(() => {
    if (currentAllowances.length > 0) {
      setSelectedItems(currentAllowances.map(a => ({ allowance_id: a.allowance_id, amount: a.amount })));
    } else {
      setSelectedItems([]);
    }
  }, [currentAllowances, isOpen]);

  const handleAddItem = () => {
    const unusedType = allTypes.find(t => !selectedItems.some(si => si.allowance_id === t.id));
    if (unusedType) {
      setSelectedItems([...selectedItems, { allowance_id: unusedType.id, amount: 0 }]);
    }
  };

  const handleUpdateItem = (index: number, field: "allowance_id" | "amount", value: any) => {
    const newItems = [...selectedItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setSelectedItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (positionId) {
      await setPositionAllowances({ positionId, allowances: selectedItems });
      onClose();
    }
  };

  return (
    <PortalModal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={`Cấu hình Phụ cấp: ${positionName}`}
    >
      <div className="space-y-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/30 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
              Các khoản phụ cấp này sẽ được tự động cộng vào bảng lương hàng tháng của mọi nhân viên giữ chức vụ <b>{positionName}</b>.
            </p>
        </div>

        <div className="space-y-3">
          {selectedItems.map((item, index) => (
            <div key={index} className="flex flex-wrap sm:flex-nowrap items-end gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-white/5">
              <div className="flex-1 min-w-[150px]">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 mb-1 block">Loại phụ cấp</label>
                <select 
                  className="w-full h-11 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-3 text-sm focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                  value={item.allowance_id}
                  onChange={(e) => handleUpdateItem(index, "allowance_id", Number(e.target.value))}
                >
                  {allTypes.map(t => (
                    <option key={t.id} value={t.id} disabled={selectedItems.some((si, i) => si.allowance_id === t.id && i !== index)}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[120px]">
                <label className="text-[10px] font-bold text-slate-400 uppercase ml-1 mb-1 block">Số tiền (VNĐ)</label>
                <input 
                  type="number"
                  className="w-full h-11 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-3 text-sm focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-mono"
                  value={item.amount}
                  onChange={(e) => handleUpdateItem(index, "amount", Number(e.target.value))}
                />
              </div>

              <Button 
                variant="ghost" 
                className="h-11 w-11 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl shrink-0"
                onClick={() => handleRemoveItem(index)}
                icon={Trash2}
              />
            </div>
          ))}

          {selectedItems.length === 0 && (
            <div className="py-10 text-center border-2 border-dashed border-slate-100 dark:border-white/5 rounded-3xl text-slate-400 text-sm">
              Chưa có phụ cấp nào cho chức vụ này
            </div>
          )}

          <Button 
            variant="secondary" 
            className="w-full border-dashed border-2 py-3 rounded-2xl hover:border-cyan-500/50 hover:text-cyan-500 transition-all"
            icon={Plus}
            onClick={handleAddItem}
            disabled={selectedItems.length >= allTypes.length}
          >
            Thêm khoản phụ cấp
          </Button>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          <Button 
            variant="primary" 
            icon={Save} 
            onClick={handleSave} 
            isLoading={isSetting}
          >
            Lưu cấu hình
          </Button>
        </div>
      </div>
    </PortalModal>
  );
};
