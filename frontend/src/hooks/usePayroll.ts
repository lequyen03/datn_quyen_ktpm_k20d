import { useState, useEffect, useCallback, useMemo } from 'react';
import { payrollApi } from '@/api/payrollApi';
import type { PayrollRecord, PayrollFilters } from '@/types/payroll';
import toast from 'react-hot-toast';

export const usePayroll = () => {
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [config, setConfig] = useState({ totalDays: 0, sundays: 0, standardDays: 0 });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const [filters, setFilters] = useState<PayrollFilters>({
    search: '',
    month: currentMonth,
    department: '',
    status: ''
  });

  const fetchPayroll = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await payrollApi.getPayrollData(filters);
      setRecords(data.records);
      setTotal(data.total);
      setConfig(data.config);
    } catch (error) {
      console.error('Lỗi lấy dữ liệu lương:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPayroll();
  }, [fetchPayroll]);

  const handleFilterChange = (key: keyof PayrollFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', month: currentMonth, department: '', status: '' });
  };

  const handleGeneratePayroll = async () => {
    setIsLoading(true);
    try {
      const [year, month] = filters.month.split('-').map(Number);
      await payrollApi.generatePayroll(month, year);
      toast.success(`Đã tính toán xong lương tháng ${month}/${year}`);
      await fetchPayroll();
    } catch (error) {
      console.error('Lỗi tính lương:', error);
      toast.error('Không thể tính toán bảng lương!');
    } finally {
      setIsLoading(false);
    }
  };

  // Tính toán các con số tổng quát (Stats)
  const stats = useMemo(() => {
    const totalGross = records.reduce((sum, r) => sum + r.netSalary, 0);
    const avgWorkDays = records.length > 0 
      ? records.reduce((sum, r) => sum + r.actualDays, 0) / records.length 
      : 0;
    
    return {
      totalPayroll: totalGross,
      employeeCount: total,
      averageWorkDays: avgWorkDays.toFixed(1)
    };
  }, [records]);

  return { 
    records, 
    total,
    config, 
    stats,
    isLoading, 
    filters, 
    handleFilterChange, 
    clearFilters, 
    refetch: fetchPayroll,
    handleGeneratePayroll
  };
};