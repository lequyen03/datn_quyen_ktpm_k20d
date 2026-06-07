import { useState, useEffect, useCallback } from 'react';
import type { DashboardData, TimeRange } from '@/types/dashboard';

// Mock API Call
const fetchDashboardMock = async (timeRange: TimeRange): Promise<DashboardData> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Tùy theo timeRange mà dữ liệu trả về sẽ khác nhau (Ở đây mock một pattern chung cho đẹp)
  const multiplier = timeRange.includes('month') ? 30 : timeRange.includes('week') ? 7 : 1;

  return {
    stats: {
      totalEmployees: 156,
      newEmployees: 3,
      totalManDays: 142 * multiplier,
      attendanceRate: 94.5,
      estimatedPayroll: 450000000 * (multiplier / 30), // Lương dự trù thay đổi theo kỳ
      payrollVariance: 2.4, // Tăng 2.4%
      pendingLeaves: 8,
      aiResolvedQueries: 42 * multiplier,
    },
    attendanceSummary: {
      present: 142,
      halfDay: 6,
      absent: 8,
    },
    payrollTrend: [
      { month: 'T10', amount: 420000000 },
      { month: 'T11', amount: 435000000 },
      { month: 'T12', amount: 480000000 }, // Thưởng cuối năm
      { month: 'T1', amount: 440000000 },
      { month: 'T2', amount: 445000000 },
      { month: 'T3', amount: 450000000 },
    ]
  };
};

export const useDashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('this_month');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchDashboardMock(timeRange);
      setData(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return { data, isLoading, timeRange, setTimeRange, refetch: loadData };
};