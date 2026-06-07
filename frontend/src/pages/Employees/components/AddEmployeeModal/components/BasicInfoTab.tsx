// @/pages/Employees/components/AddEmployeeModal/components/BasicInfoTab.tsx
import { InputField } from "@/components/common/InputField";
import { SelectField } from "@/components/common/SelectField";
import { useDepartments } from "@/hooks/useDepartments";
import { usePositions } from "@/hooks/usePositions";
import {
  User,
  Mail,
  Lock,
  Fingerprint,
  Phone,
  MapPin,
  CreditCard,
  Briefcase,
  FileText,
  Landmark,
} from "lucide-react";

export const BasicInfoTab = ({ formData, setFormData, isEdit }: any) => {
  const { departments } = useDepartments();
  const { positions } = usePositions();

  const updateProfile = (key: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      profile: { ...prev.profile, [key]: value },
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* SECTION 1: TÀI KHOẢN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/5">
        <div className="md:col-span-2 flex items-center gap-2 mb-2 text-cyan-600 font-bold text-xs uppercase">
          <Lock size={14} /> Tài khoản hệ thống
        </div>
        <InputField
          label="Tên đăng nhập"
          icon={User}
          required
          value={formData.username}
          onChange={(e) =>
            setFormData({ ...formData, username: e.target.value })
          }
        />
        <InputField
          label="Mã nhân viên"
          icon={Fingerprint}
          required
          placeholder="NV-001"
          value={formData.code_user}
          onChange={(e) =>
            setFormData({ ...formData, code_user: e.target.value })
          }
        />
        <InputField
          label="Email công ty"
          icon={Mail}
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        <InputField
          label="Mật khẩu hệ thống"
          icon={Lock}
          type="text"
          required
          value={formData.password}
          onChange={(e: any) =>
            setFormData({ ...formData, password: e.target.value })
          }
        />
      </div>

      {/* SECTION 2: HỒ SƠ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 flex items-center gap-2 mb-2 text-amber-600 font-bold text-xs uppercase">
          <User size={14} /> Thông tin cá nhân
        </div>
        <InputField
          label="Họ và tên"
          icon={User}
          containerClassName="md:col-span-2"
          value={formData.profile.full_name}
          onChange={(e) => updateProfile("full_name", e.target.value)}
        />
        <InputField
          label="Số điện thoại"
          icon={Phone}
          value={formData.profile.phone}
          onChange={(e) => updateProfile("phone", e.target.value)}
        />
        <InputField
          label="Số CCCD"
          icon={CreditCard}
          value={formData.profile.citizen_id}
          onChange={(e) => updateProfile("citizen_id", e.target.value)}
        />

        <SelectField
          id="modal-dept-select"
          label="Phòng ban"
          icon={<Briefcase className="w-4 h-4" />}
          options={departments.map((d) => ({ id: d.id, name: d.name }))}
          value={formData.profile.department_id}
          onChange={(val) => updateProfile("department_id", Number(val))}
        />

        <SelectField
          id="modal-pos-select"
          label="Vị trí / Chức vụ"
          icon={<Briefcase className="w-4 h-4" />}
          options={positions.map((p) => ({ id: p.id, name: p.name }))}
          value={formData.profile.position_id}
          onChange={(val) => updateProfile("position_id", Number(val))}
        />

        <InputField
          label="Tài khoản ngân hàng"
          icon={Landmark}
          value={formData.profile.bank_account}
          onChange={(e) => updateProfile("bank_account", e.target.value)}
        />

        <SelectField
          id="modal-contract-select"
          label="Loại hợp đồng"
          icon={<FileText className="w-4 h-4" />}
          options={[
            { id: "Thử việc", name: "Thử việc" },
            { id: "Chính thức", name: "Chính thức" },
            { id: "Thời vụ", name: "Thời vụ" },
          ]}
          value={formData.profile.contract_types}
          onChange={(val) => updateProfile("contract_types", String(val))}
        />

        <InputField
          label="Địa chỉ thường trú"
          icon={MapPin}
          containerClassName="md:col-span-2"
          value={formData.profile.address}
          onChange={(e) => updateProfile("address", e.target.value)}
        />

        {isEdit && (
          <SelectField
            id="modal-status-select"
            label="Trạng thái nhân sự"
            icon={<Briefcase className="w-4 h-4" />} // Using Briefcase for now as I need to import Activity if I want to use it
            options={[
              { id: "active", name: "Đang làm việc" },
              { id: "inactive", name: "Đã nghỉ việc" },
            ]}
            value={formData.status}
            onChange={(val) => setFormData({ ...formData, status: String(val) })}
          />
        )}
      </div>
    </div>
  );
};
