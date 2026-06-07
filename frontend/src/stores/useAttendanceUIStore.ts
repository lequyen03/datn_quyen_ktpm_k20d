import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AttendanceUIState {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
}

export const useAttendanceUIStore = create<AttendanceUIState>()(
  persist(
    (set) => ({
      activeTab: 'shifts', // Tab mặc định khi lần đầu truy cập
      setActiveTab: (tabId) => set({ activeTab: tabId }),
    }),
    {
      name: 'attendance-ui-storage', // Tên key trong localStorage
    }
  )
);