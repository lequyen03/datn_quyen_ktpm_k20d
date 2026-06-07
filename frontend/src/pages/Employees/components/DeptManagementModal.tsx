import React, { useState } from "react";
import { useDepartments } from "@/hooks/useDepartments";
import { PortalModal } from "@/components/common/PortalModal";
import { InputField } from "@/components/common/InputField";
import { Button } from "@/components/common/Button"; // Import hàng hiệu
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Building2,
  Info,
  Hash,
} from "lucide-react";
import { ConfirmModal } from "@/components/common/ConfirmModal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DeptManagementModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const { 
    departments, 
    addDept, 
    updateDept, 
    deleteDept, 
    isAdding, 
    isUpdating,
    isDeleting // <--- THÊM DÒNG NÀY VÀO ĐÂY
  } = useDepartments();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [deptName, setDeptName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim()) return;

    // 1. Chuẩn bị dữ liệu: Dùng null thay vì 0 để đúng chuẩn Optional[int] của FastAPI
    const payloadData = {
      name: deptName,
      parent_id: null, // Chốt null để Database hiểu là "Cấp cao nhất"
      manager_id: null, // Chốt null nếu chưa có người quản lý
    };

    if (editingId) {
      // 2. Cập nhật: Truyền ID của bản ghi cũ kèm dữ liệu mới
      updateDept({
        id: editingId,
        ...payloadData,
      });
      setEditingId(null); // Reset trạng thái Edit
    } else {
      // 3. Thêm mới: Truyền id: 0 (hoặc bỏ qua tùy Type định nghĩa) kèm dữ liệu
      addDept({
        id: 0,
        ...payloadData,
      });
    }

    // 4. Reset ô nhập liệu sau khi thao tác
    setDeptName("");
  };

  const startEdit = (dept: any) => {
    setEditingId(dept.id);
    setDeptName(dept.name);
  };

  const handleCancel = () => {
    setEditingId(null);
    setDeptName("");
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteDept(deleteTarget.id, {
        onSuccess: () => setDeleteTarget(null), // Xóa xong thì đóng modal confirm
      });
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý Danh mục Phòng ban"
    >
      <div className="space-y-6">
        {/* 1. FORM NHẬP LIỆU */}
        <form
          onSubmit={handleSubmit}
          className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-[1.5rem] border border-slate-200 dark:border-white/5 shadow-inner"
        >
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <InputField
                label={editingId ? "Đang chỉnh sửa" : "Tạo phòng ban"}
                icon={Building2}
                placeholder="Nhập tên phòng ban..."
                required
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                onClear={() => setDeptName("")}
              />
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              {/* Dùng Button Primary với logic Loading tự động */}
              <Button
                type="submit"
                variant="primary"
                isLoading={isAdding || isUpdating}
                disabled={!deptName.trim()}
                icon={editingId ? Save : Plus}
                className="flex-1 sm:flex-none h-[46px] min-w-[100px]"
              >
                {editingId ? "Lưu" : "Thêm"}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                  className="h-[46px] px-4"
                >
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
        </form>

        {/* 2. DANH SÁCH PHÒNG BAN */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
              <Info className="w-3.5 h-3.5" /> Cơ cấu tổ chức (
              {departments.length})
            </label>
          </div>

          <div className="grid gap-2">
            {departments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm italic border-2 border-dashed border-slate-100 dark:border-white/5 rounded-3xl">
                Chưa có dữ liệu
              </div>
            ) : (
              departments.map((dept) => (
                <div
                  key={dept.id}
                  className={`
                    flex items-center justify-between p-4 rounded-2xl border transition-all group
                    ${
                      editingId === dept.id
                        ? "bg-cyan-50/50 border-cyan-500/50 ring-2 ring-cyan-500/10"
                        : "bg-white dark:bg-slate-800/30 border-slate-100 dark:border-white/5 hover:border-cyan-500/30"
                    }
                  `}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-cyan-500 transition-colors">
                      <Hash className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 text-sm">
                      {dept.name}
                    </span>
                  </div>

                  <div className="flex gap-1 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Dùng Button variant ghost cho các action nhỏ trong list */}
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Pencil}
                      onClick={() => startEdit(dept)}
                      className="text-slate-400 hover:text-cyan-500"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Trash2}
                      onClick={() =>
                        setDeleteTarget({ id: dept.id, name: dept.name })
                      } // Thay confirm() bằng cái này
                      className="text-slate-400 hover:text-rose-500"
                    />

                    <ConfirmModal
                      isOpen={!!deleteTarget}
                      onClose={() => setDeleteTarget(null)}
                      onConfirm={handleConfirmDelete}
                      isLoading={isDeleting}
                      title="Xóa phòng ban?"
                      message={`Bác có chắc chắn muốn xóa "${deleteTarget?.name}" không? Hành động này không thể hoàn tác.`}
                      confirmLabel="Xác nhận xóa"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </PortalModal>
  );
};
