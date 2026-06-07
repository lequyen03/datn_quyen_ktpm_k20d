// @/pages/Employees/components/AddEmployeeModal/components/PermissionsTab.tsx
import { useMemo, useState } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { useRoles } from "@/hooks/useRoles";
import { TreeCheckboxGroup } from "@/components/common/TreeCheckboxGroup";
import { SelectField } from "@/components/common/SelectField";
import { ShieldPlus, Info } from "lucide-react";
import { RoleManagementSubModal } from "./RoleManagementSubModal";

export const PermissionsTab = ({ formData, setFormData }: any) => {
  const { permissionTree, isLoadingTree } = usePermissions();
  const { roles, isLoading: isLoadingRoles } = useRoles();
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  // 1. Flatten danh sách quyền để tra cứu nhanh
  const flatPermissions = useMemo(() => {
    return permissionTree.flatMap(group => group.permissions);
  }, [permissionTree]);

  // 2. Chuyển đổi dữ liệu cho cây Checkbox
  const formattedTreeData = useMemo(() => {
    return permissionTree.map((group, index) => ({
      id: -(index + 1), // ID giả cho Group (số âm để tránh trùng với ID quyền thật)
      label: group.group_name,
      children: group.permissions.map((p: any) => ({
        id: p.id,
        label: p.name,
      })),
    }));
  }, [permissionTree]);

  // 3. Tính toán danh sách ID quyền được kế thừa từ Role hiện tại
  const inheritedPermissionIds = useMemo(() => {
    if (!formData.role_id || !roles.length) return [];
    const selectedRole = roles.find(r => r.id === Number(formData.role_id));
    if (!selectedRole || !selectedRole.permissions) return [];

    const ids: number[] = [];
    flatPermissions.forEach((p: any) => {
      // Kiểm tra cả trường hợp perm là string (code) hoặc object {code: ...}
      const isInherited = selectedRole.permissions.some((perm: any) => {
        const rolePermCode = typeof perm === 'object' ? perm.code : perm;
        return rolePermCode === p.code;
      });
      
      if (isInherited) ids.push(p.id);
    });
    return ids;
  }, [formData.role_id, roles, flatPermissions]);

  // 4. Tổng hợp quyền hiển thị = Quyền từ Role (disabled) + Quyền riêng lẻ (checked)
  const allSelectedIds = useMemo(() => {
    const combined = new Set([...inheritedPermissionIds, ...(formData.permission_ids || [])]);
    return Array.from(combined);
  }, [inheritedPermissionIds, formData.permission_ids]);

  // 5. Xử lý đổi Role: Cập nhật role_id và lọc bỏ các quyền riêng lẻ nếu nó đã có trong role mới
  const handleRoleChange = (roleId: string | number) => {
    const newRoleId = roleId ? Number(roleId) : null;
    const selectedRole = roles.find(r => r.id === newRoleId);
    const newRolePermCodes = selectedRole?.permissions || [];

    setFormData((prev: any) => {
      // Lọc bỏ những quyền riêng lẻ mà Role mới này đã bao hàm rồi
      const cleanedIndividualIds = (prev.permission_ids || []).filter((id: number) => {
        const p = flatPermissions.find(fp => fp.id === id);
        if (!p) return true;
        const isNowInherited = newRolePermCodes.some((perm: any) => 
          (typeof perm === 'object' ? perm.code : perm) === p.code
        );
        return !isNowInherited;
      });

      return { 
        ...prev, 
        role_id: newRoleId,
        permission_ids: cleanedIndividualIds
      };
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dropdown chọn Nhóm quyền mẫu */}
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <SelectField
              id="role-select"
              label="Nhóm quyền mẫu (Role)"
              placeholder={isLoadingRoles ? "Đang tải danh sách..." : "Chọn nhóm quyền để áp dụng nhanh..."}
              options={roles.map(r => ({ id: r.id, name: r.name }))}
              value={formData.role_id || ""}
              onChange={handleRoleChange}
              disabled={isLoadingRoles}
            />
          </div>
          <button 
            type="button"
            onClick={() => setIsRoleModalOpen(true)}
            className="mb-1 p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-cyan-500 hover:text-white transition-all group border border-slate-200 dark:border-white/10"
            title="Quản lý bộ quyền"
          >
            <ShieldPlus className="w-5 h-5" />
          </button>
        </div>

        {/* Tip Box */}
        <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl flex items-start gap-3">
          <Info className="w-4 h-4 text-cyan-500 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-cyan-600 dark:text-cyan-400 leading-relaxed">
            <span className="font-bold">Hướng dẫn:</span> Các quyền có màu mờ là quyền mặc định của Nhóm quyền mẫu (không thể bỏ tích). Bạn có thể tích thêm các ô trống để cấp thêm quyền riêng lẻ cho nhân viên này.
          </p>
        </div>
      </div>

      {/* Cây phân quyền */}
      {isLoadingTree ? (
        <div className="py-20 text-center text-sm text-slate-400 animate-pulse flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          Đang tải dữ liệu quyền hạn...
        </div>
      ) : (
        <div className="border border-slate-100 dark:border-white/5 rounded-2xl overflow-hidden bg-white/50 dark:bg-slate-900/50 shadow-inner">
          <TreeCheckboxGroup
            data={formattedTreeData}
            selectedIds={allSelectedIds}
            disabledIds={inheritedPermissionIds} // Khóa các quyền đã có từ Role
            onChange={(ids) => {
              // CHỈ LƯU các quyền mà người dùng tích thêm (không nằm trong Role)
              const individualIds = ids.filter(id => !inheritedPermissionIds.includes(id as number));
              setFormData((prev: any) => ({ ...prev, permission_ids: individualIds }));
            }}
          />
        </div>
      )}

      {/* Modal quản lý Role */}
      <RoleManagementSubModal 
        isOpen={isRoleModalOpen} 
        onClose={() => setIsRoleModalOpen(false)} 
      />
    </div>
  );
};