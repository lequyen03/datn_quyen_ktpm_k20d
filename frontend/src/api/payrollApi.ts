import axiosClient from './axiosClient';
import type { PayrollRecord, PayrollFilters } from '@/types/payroll';

// Hàm helper tính số ngày Chủ nhật trong 1 tháng
const getSundaysInMonth = (year: number, month: number) => {
  let count = 0;
  const date = new Date(year, month - 1, 1);
  while (date.getMonth() === month - 1) {
    if (date.getDay() === 0) count++;
    date.setDate(date.getDate() + 1);
  }
  return count;
};

export const payrollApi = {
  getPayrollData: async (filters: PayrollFilters): Promise<{ records: PayrollRecord[], total: number, config: { totalDays: number, sundays: number, standardDays: number } }> => {
    const [year, month] = filters.month.split('-').map(Number);
    
    // Gọi API thực tế
    const response = await axiosClient.get(`/payroll/payslips`, {
      params: { 
        month, 
        year,
        search: filters.search,
        department_name: filters.department,
        status: filters.status
      }
    });

    const totalDays = new Date(year, month, 0).getDate();
    const sundays = getSundaysInMonth(year, month);
    const standardDays = 26; // Hoặc bác có thể dùng totalDays - sundays tùy quy định

    // Map dữ liệu từ Backend về giao diện
    const records: PayrollRecord[] = response.data.records.map((item: any) => {
        // Tính tổng phụ cấp từ JSON
        const allowances = item.allowances_deductions || {};
        const totalAllowance = Object.values(allowances).reduce((a: any, b: any) => a + b, 0) as number;

        return {
            id: String(item.id),
            employeeCode: item.code_user,
            fullName: item.full_name,
            department: item.department_name || 'Chưa rõ',
            baseSalary: Number(item.base_salary || 0),
            standardDays: Number(item.standard_working_days || 26),
            actualDays: Number(item.total_work_days || 0),
            allowance: totalAllowance,
            allowanceDetails: allowances,
            deduction: 0,
            taxAndInsurance: 0,
            netSalary: Number(item.net_salary || 0),
            status: item.status || 'draft'
        };
    });

    return {
      records,
      total: response.data.total,
      config: { totalDays, sundays, standardDays }
    };
  },

  generatePayroll: async (month: number, year: number) => {
    return await axiosClient.post('/payroll/generate', { month, year });
  },

  updateStatus: async (id: string, status: string) => {
    return await axiosClient.put(`/payroll/payslips/${id}/status`, { status });
  },

  updateStatusBatch: async (ids: number[], status: string) => {
    return await axiosClient.put(`/payroll/payslips/batch-status`, { ids, status });
  }
};