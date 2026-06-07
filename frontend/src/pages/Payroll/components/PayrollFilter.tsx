import React from 'react';
import { Search } from 'lucide-react';
import type { PayrollFilters } from '@/types/payroll';
import { MonthPicker } from '@/components/common/MonthPicker';
import { useDepartments } from '@/hooks/useDepartments';
import { InputField } from '@/components/common/InputField';
import { SelectField } from '@/components/common/SelectField';

interface Props {
  filters: PayrollFilters;
  onChange: (key: keyof PayrollFilters, value: string) => void;
}

export const PayrollFilter: React.FC<Props> = ({ filters, onChange }) => {
  const { departments } = useDepartments();

  return (
    <div className="space-y-5">
      <InputField
        label="Tìm kiếm"
        placeholder="Mã NV, Tên..."
        icon={Search}
        value={filters.search}
        onChange={(e) => onChange('search', e.target.value)}
        onClear={() => onChange('search', '')}
      />

      <MonthPicker
        label="KỲ LƯƠNG (THÁNG)"
        value={filters.month}
        onChange={(val) => onChange('month', val)}
        className="w-full"
      />

      <SelectField
        id="department-filter"
        label="Phòng ban"
        value={filters.department}
        onChange={(val) => onChange('department', String(val))}
        options={departments.map(dept => ({ id: dept.name, name: dept.name }))}
        placeholder="Tất cả phòng ban"
      />

      <SelectField
        id="status-filter"
        label="Trạng thái"
        value={filters.status}
        onChange={(val) => onChange('status', String(val))}
        options={[
          { id: 'draft', name: 'Bản nháp' },
          { id: 'approved', name: 'Đã chốt' },
          { id: 'paid', name: 'Đã thanh toán' }
        ]}
        placeholder="Tất cả trạng thái"
      />
    </div>
  );
};