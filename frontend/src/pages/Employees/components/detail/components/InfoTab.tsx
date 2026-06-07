import { Mail, Phone, MapPin, CreditCard, Landmark, UserCircle } from 'lucide-react';
import { DetailItem } from './DetailItem';

export const InfoTab = ({ employee }: { employee: any }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4">
    <DetailItem icon={UserCircle} label="Họ và tên" value={employee.profile.full_name} />
    <DetailItem icon={Mail} label="Email" value={employee.email} />
    <DetailItem icon={Phone} label="Số điện thoại" value={employee.profile.phone} />
    <DetailItem icon={MapPin} label="Địa chỉ" value={employee.profile.address} />
    <DetailItem icon={CreditCard} label="CCCD/Passport" value={employee.profile.citizen_id} />
    <DetailItem icon={Landmark} label="Ngân hàng" value={employee.profile.bank_account} />
  </div>
);