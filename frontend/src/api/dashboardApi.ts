import {type DashboardData } from '@/types/dashboard';

export const dashboardApi = {
  getDashboardData: async (): Promise<DashboardData> => {
    // Giả lập delay gọi API
    await new Promise(resolve => setTimeout(resolve, 800));

    return {
      stats: {
        totalEmployees: 156,
        newEmployees: 3,
        totalManDays: 3840,
        attendanceRate: 94.5,
        estimatedPayroll: 1250000000,
        payrollVariance: 4.2,
        pendingLeaves: 8,
        aiResolvedQueries: 342,
      },
      attendanceSummary: {
        present: 142,
        halfDay: 6,
        absent: 8,
      },
      payrollTrend: [
        { month: 'T1', amount: 1100000000 },
        { month: 'T2', amount: 1150000000 },
        { month: 'T3', amount: 1200000000 },
        { month: 'T4', amount: 1250000000 },
      ]
    };
  }
};