import React, { useState } from "react";
import { usePositions } from "@/hooks/usePositions"; // Hook bác vừa viết
import { PortalModal } from "@/components/common/PortalModal";
import { InputField } from "@/components/common/InputField";
import { Button } from "@/components/common/Button";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  Briefcase,
  Info,
  Hash,
  Coins,
  FileText,
} from "lucide-react";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { AllowanceTypeModal } from "./AllowanceTypeModal";
import { PositionAllowanceSubModal } from "./PositionAllowanceSubModal";
import { Settings } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PosManagementModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const {
    positions,
    addPos,
    updatePos,
    deletePos,
    isAdding,
    isUpdating,
    isDeleting,
  } = usePositions();

  // State quản lý Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [posName, setPosName] = useState("");
  const [posSalary, setPosSalary] = useState<number>(0);
  const [posDesc, setPosDesc] = useState("");

  // Quản lý Modal phụ cấp
  const [isAllowanceTypeOpen, setIsAllowanceTypeOpen] = useState(false);
  const [allowanceConfigTarget, setAllowanceConfigTarget] = useState<{ id: number; name: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posName.trim()) return;

    const payload = {
      id: editingId || 0, // Add gửi 0, Update gửi ID thật
      name: posName,
      base_salary: Number(posSalary),
      description: posDesc,
    };

    if (editingId) {
      updatePos(payload, {
        onSuccess: () => resetForm(),
      });
    } else {
      addPos(payload, {
        onSuccess: () => resetForm(),
      });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setPosName("");
    setPosSalary(0);
    setPosDesc("");
  };

  const startEdit = (pos: any) => {
    setEditingId(pos.id);
    setPosName(pos.name);
    setPosSalary(pos.base_salary);
    setPosDesc(pos.description);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deletePos(deleteTarget.id, {
        onSuccess: () => setDeleteTarget(null),
      });
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý Danh mục Chức vụ"
    >
      <div className="space-y-6">
        {/* Nút mở quản lý loại phụ cấp */}
        <div className="flex justify-between items-center bg-cyan-50/50 dark:bg-cyan-500/5 p-4 rounded-2xl border border-cyan-100 dark:border-cyan-500/10">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
                    <Coins className="w-5 h-5" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Danh mục Phụ cấp</h4>
                    <p className="text-[10px] text-slate-500 font-medium">Thiết lập các loại phụ cấp (Ăn trưa, Xăng xe...)</p>
                </div>
            </div>
            <Button 
                variant="primary" 
                size="sm" 
                className="rounded-xl h-10 px-4 bg-cyan-600 hover:bg-cyan-700" 
                icon={Settings}
                onClick={() => setIsAllowanceTypeOpen(true)}
            >
                Cấu hình
            </Button>
        </div>

        {/* 1. FORM NHẬP LIỆU */}
        <form
          onSubmit={handleSubmit}
          className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-[1.5rem] border border-slate-200 dark:border-white/5 shadow-inner"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-1">
              <InputField
                label="Tên chức vụ"
                icon={Briefcase}
                placeholder="VD: Trưởng phòng..."
                required
                value={posName}
                onChange={(e) => setPosName(e.target.value)}
              />
            </div>
            <div className="col-span-1">
              <InputField
                label="Lương cơ bản"
                icon={Coins}
                type="number"
                placeholder="Nhập số tiền..."
                value={posSalary}
                onChange={(e) => setPosSalary(Number(e.target.value))}
              />
            </div>
            <div className="col-span-1 sm:col-span-2">
              <InputField
                label="Mô tả chức vụ"
                icon={FileText}
                placeholder="Mô tả ngắn gọn về vai trò..."
                value={posDesc}
                onChange={(e) => setPosDesc(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={resetForm}
                className="h-[46px] px-4"
              >
                Hủy
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              isLoading={isAdding || isUpdating}
              disabled={!posName.trim()}
              icon={editingId ? Save : Plus}
              className="h-[46px] min-w-[120px]"
            >
              {editingId ? "Cập nhật" : "Thêm chức vụ"}
            </Button>
          </div>
        </form>

        {/* 2. DANH SÁCH CHỨC VỤ */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2 px-1">
            <Info className="w-3.5 h-3.5" /> Danh sách chức vụ ({positions.length})
          </label>

          <div className="grid gap-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
            {positions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm italic border-2 border-dashed border-slate-100 dark:border-white/5 rounded-3xl">
                Chưa có dữ liệu chức vụ
              </div>
            ) : (
              positions.map((pos) => (
                <div
                  key={pos.id}
                  className={`
                    flex items-center justify-between p-4 rounded-2xl border transition-all group
                    ${editingId === pos.id
                      ? "bg-cyan-50/50 border-cyan-500/50 ring-2 ring-cyan-500/10"
                      : "bg-white dark:bg-slate-800/30 border-slate-100 dark:border-white/5 hover:border-cyan-500/30"
                    }
                  `}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-cyan-500 transition-colors">
                      <Hash className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                        {pos.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        Lương: {new Intl.NumberFormat('vi-VN').format(pos.base_salary)}đ
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Coins}
                      title="Cấu hình phụ cấp"
                      onClick={() => setAllowanceConfigTarget({ id: pos.id, name: pos.name })}
                      className="text-slate-400 hover:text-cyan-500"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Pencil}
                      onClick={() => startEdit(pos)}
                      className="text-slate-400 hover:text-cyan-500"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() => setDeleteTarget({ id: pos.id, name: pos.name })}
                      className="text-slate-400 hover:text-rose-500"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Xóa chức vụ?"
        message={`Bác có chắc muốn xóa "${deleteTarget?.name}"? Hệ thống sẽ không cho xóa nếu đang có nhân viên giữ chức vụ này.`}
        confirmLabel="Xác nhận xóa"
      />

      <AllowanceTypeModal 
        isOpen={isAllowanceTypeOpen} 
        onClose={() => setIsAllowanceTypeOpen(false)} 
      />

      <PositionAllowanceSubModal
        isOpen={!!allowanceConfigTarget}
        onClose={() => setAllowanceConfigTarget(null)}
        positionId={allowanceConfigTarget?.id || null}
        positionName={allowanceConfigTarget?.name || ""}
      />
    </PortalModal>
  );
};