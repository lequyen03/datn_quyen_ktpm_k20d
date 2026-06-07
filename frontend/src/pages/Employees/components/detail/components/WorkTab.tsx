import { Building2, Briefcase, FileCheck, Calendar } from 'lucide-react';
import { DetailItem } from './DetailItem';

export const WorkTab = ({ employee }: { employee: any }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4">
    <DetailItem icon={Building2} label="Phòng ban" value={employee.profile.department_name} />
    <DetailItem icon={Briefcase} label="Chức vụ" value={employee.profile.position_name} />
    <DetailItem icon={FileCheck} label="Loại hợp đồng" value={employee.profile.contract_types} />
    <DetailItem icon={Calendar} label="Ngày gia nhập" value={new Date(employee.profile.joining_date).toLocaleDateString('vi-VN')} />
  </div>
);