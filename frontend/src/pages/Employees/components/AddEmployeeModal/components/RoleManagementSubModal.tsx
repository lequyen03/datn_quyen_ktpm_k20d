
import React, { useState } from "react";
import { PortalModal } from "@/components/common/PortalModal";
import { Button } from "@/components/common/Button";
import { useRoles } from "@/hooks/useRoles";
import { usePermissions } from "@/hooks/usePermissions";
import { InputField } from "@/components/common/InputField";
import { TreeCheckboxGroup } from "@/components/common/TreeCheckboxGroup";
import { Plus, Edit2, Trash2, ChevronLeft, Save } from "lucide-react";
import type { Role } from "@/types/role";
import toast from "react-hot-toast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleManagementSubModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { roles, addRole, updateRole, deleteRole, isLoading } = useRoles();
  const { permissionTree } = usePermissions();

  const [view, setView] = useState<"list" | "form">("list");
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);

  const formattedTreeData = React.useMemo(() => {
    return permissionTree.map((group, index) => ({
      id: -(index + 1),
      label: group.group_name,
      children: group.permissions.map((p: any) => ({
        id: p.code, // Sử dụng code cho Role Permissions (BE yêu cầu string code)
        label: p.name,
      })),
    }));
  }, [permissionTree]);

  const handleAdd = () => {
    setEditingRole({ name: "", description: "", permissions: [] });
    setView("form");
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setView("form");
  };

  const handleSave = () => {
    if (!editingRole?.name) {
      toast.error("Vui lòng nhập tên bộ quyền");
      return;
    }

    const payload = {
      name: editingRole.name,
      description: editingRole.description || "",
      // Chỉ lấy các permission code là string, loại bỏ các ID nhóm là number
      permissions: (editingRole.permissions || []).filter(p => typeof p === 'string')
    };

    if (editingRole.id) {
      updateRole({ id: editingRole.id, payload }, {
        onSuccess: () => setView("list")
      });
    } else {
      addRole(payload, {
        onSuccess: () => setView("list")
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa bộ quyền này? Nhân viên đang thuộc nhóm này sẽ bị mất nhóm quyền (nhưng vẫn giữ quyền riêng lẻ).")) {
      deleteRole(id);
    }
  };

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý Bộ quyền (Roles)"
      size="lg"
    >
      <div className="min-h-[500px] flex flex-col">
        {view === "list" ? (
          <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-slate-500">
                Tạo các bộ quyền mẫu để áp dụng nhanh cho nhân viên.
              </p>
              <Button size="sm" onClick={handleAdd} icon={Plus}>
                Thêm bộ quyền
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {roles.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-3xl">
                  Chưa có bộ quyền nào. Hãy tạo mới ngay!
                </div>
              ) : (
                roles.map(role => (
                  <div
                    key={role.id}
                    className="p-4 rounded-2xl border border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5 hover:border-cyan-500/30 transition-all flex justify-between items-center group"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">{role.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">{role.description || "Không có mô tả"}</p>
                      <div className="mt-2 flex gap-1">
                        <span className="text-[10px] px-2 py-0.5 bg-cyan-100 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded-full font-medium">
                          {role.permissions.length} quyền hạn
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => handleEdit(role)}
                        className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-500/20 text-blue-600 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(role.id)}
                        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={() => setView("list")}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                <ChevronLeft className="w-5 h-5 dark:text-slate-200" />
              </button>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">
                {editingRole?.id ? "Chỉnh sửa bộ quyền" : "Thêm bộ quyền mới"}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                label="Tên bộ quyền"
                placeholder="VD: Quản lý chi nhánh, Nhân viên thử việc..."
                value={editingRole?.name || ""}
                onChange={(e) => setEditingRole(prev => ({ ...prev!, name: e.target.value }))}
              />
              <InputField
                label="Mô tả"
                placeholder="Ghi chú về mục đích của bộ quyền này..."
                value={editingRole?.description || ""}
                onChange={(e) => setEditingRole(prev => ({ ...prev!, description: e.target.value }))}
              />
            </div>

            <div className="flex-1 overflow-hidden flex flex-col border border-slate-100 dark:border-white/5 rounded-2xl bg-slate-50/50 dark:bg-white/5">
              <div className="p-3 border-b border-slate-100 dark:border-white/5 bg-white/50 dark:bg-slate-800/50">
                <span className="text-xs font-bold text-slate-500 uppercase">Danh sách quyền hạn trong bộ</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2">
                <TreeCheckboxGroup
                  data={formattedTreeData}
                  selectedIds={editingRole?.permissions || []}
                  maxHeight="300px"
                  onChange={(codes) => setEditingRole(prev => ({ ...prev!, permissions: codes as string[] }))}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="secondary" className="flex-1" onClick={() => setView("list")}>
                Hủy bỏ
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                icon={Save}
                onClick={handleSave}
                isLoading={isLoading}
              >
                Lưu bộ quyền
              </Button>
            </div>
          </div>
        )}
      </div>
    </PortalModal>
  );
};
