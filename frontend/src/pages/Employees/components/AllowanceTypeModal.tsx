import React, { useState } from "react";
import { useAllowanceTypes, useAllowanceMutation } from "@/hooks/useAllowance";
import { PortalModal } from "@/components/common/PortalModal";
import { InputField } from "@/components/common/InputField";
import { Button } from "@/components/common/Button";
import {
  Plus, Pencil, Trash2, Save, Coins, FileText, Info, Hash, CheckCircle2, XCircle
} from "lucide-react";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AllowanceTypeModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { data: allowanceTypes = [] } = useAllowanceTypes();
  const { addAllowanceType, updateAllowanceType, deleteAllowanceType } = useAllowanceMutation();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [isTaxable, setIsTaxable] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDesc("");
    setIsTaxable(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = { name, description: desc, is_taxable: isTaxable };

    if (editingId) {
      await updateAllowanceType({ id: editingId, data: payload });
    } else {
      await addAllowanceType(payload);
    }
    resetForm();
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setName(item.name);
    setDesc(item.description || "");
    setIsTaxable(item.is_taxable);
  };

  return (
    <PortalModal isOpen={isOpen} onClose={onClose} title="Danh mục Loại Phụ cấp">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-white/5 shadow-inner">
          <div className="grid grid-cols-1 gap-4">
            <InputField
              label="Tên phụ cấp"
              icon={Coins}
              placeholder="VD: Phụ cấp ăn trưa..."
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <InputField
              label="Mô tả"
              icon={FileText}
              placeholder="Ghi chú về loại phụ cấp này..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <div className="flex items-center gap-3 px-1">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Có tính thuế TNCN?</label>
              <button
                type="button"
                onClick={() => setIsTaxable(!isTaxable)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${isTaxable
                    ? "bg-emerald-100 text-emerald-600 border border-emerald-200"
                    : "bg-slate-100 text-slate-500 border border-slate-200"
                  }`}
              >
                {isTaxable ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                {isTaxable ? "Có" : "Không"}
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>Hủy</Button>
            )}
            <Button
              type="submit"
              variant="primary"
              icon={editingId ? Save : Plus}
              disabled={!name.trim()}
            >
              {editingId ? "Cập nhật" : "Thêm mới"}
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2 px-1">
            <Info className="w-3.5 h-3.5" /> Hiện có ({allowanceTypes.length})
          </label>

          <div className="grid gap-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
            {allowanceTypes.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 rounded-2xl border bg-white dark:bg-slate-800/30 border-slate-100 dark:border-white/5 hover:border-cyan-500/30 group transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-cyan-500 transition-colors">
                    <Hash className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{item.is_taxable ? "Có tính thuế" : "Miễn thuế"}</span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <Button variant="ghost" size="sm" icon={Pencil} onClick={() => startEdit(item)} />
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setDeleteTarget({ id: item.id, name: item.name })} className="hover:text-rose-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteAllowanceType(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        title="Xóa loại phụ cấp?"
        message={`Bác có chắc muốn xóa "${deleteTarget?.name}"?`}
      />
    </PortalModal>
  );
};
