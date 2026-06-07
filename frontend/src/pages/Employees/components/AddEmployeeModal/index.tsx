import React, { useState } from "react";
import { PortalModal } from "@/components/common/PortalModal";
import { Button } from "@/components/common/Button";
import { Tabs } from "@/components/common/Tabs";
import { User, ShieldCheck } from "lucide-react";
import { BasicInfoTab } from "./components/BasicInfoTab";
import { PermissionsTab } from "./components/PermissionsTab";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: any) => void;
  isLoading: boolean;
  initialData?: any;
}

const initialFormState = {
  username: "",
  password: "",
  email: "",
  status: "active",
  code_user: "",
  role_id: null as number | null,
  profile: {
    full_name: "",
    phone: "",
    address: "",
    citizen_id: "",
    bank_account: "",
    position_id: 0,
    department_id: 0,
    contract_types: "Thử việc",
  },
  permission_ids: [],
};

export const AddEmployeeModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSuccess,
  isLoading,
  initialData,
}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [activeTab, setActiveTab] = useState("basic");

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          username: initialData.username || "",
          password: initialData.password || "",
          email: initialData.email || "",
          status: initialData.status || "active",
          code_user: initialData.code_user || "",
          role_id: initialData.role_id || null,
          profile: { ...initialData.profile },
          permission_ids: initialData.individual_permission_ids || [],
        });
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPayload = {
      ...formData,
      permission_ids: formData.permission_ids.filter((id) => id > 0),
    };
    onSuccess(cleanPayload);
  };

  const handleClose = () => {
    setFormData(initialFormState);
    onClose();
  };
  const isEdit = !!initialData;
  const formTabs = [
    {
      id: "basic",
      label: "Thông tin nhân sự",
      icon: User,
      content: (
        <BasicInfoTab
          formData={formData}
          setFormData={setFormData}
          isEdit={isEdit}
        />
      ),
    },
    {
      id: "perms",
      label: "Quyền hạn hệ thống",
      icon: ShieldCheck,
      content: <PermissionsTab formData={formData} setFormData={setFormData} />,
    },
  ];

  return (
    <PortalModal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEdit ? "Cập nhật Hồ sơ Nhân sự" : "Tiếp nhận Nhân sự mới"}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        <div className="flex-1">
          <Tabs
            className="-mt-3"
            tabs={formTabs}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>

        <div className="flex gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-white/5">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={handleClose}
            type="button"
          >
            Hủy bỏ
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            type="submit"
            isLoading={isLoading}
          >
            Lưu hồ sơ nhân sự
          </Button>
        </div>
      </form>
    </PortalModal>
  );
};
