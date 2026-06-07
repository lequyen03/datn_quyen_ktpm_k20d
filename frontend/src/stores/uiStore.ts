import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  expandedFields: Record<string, boolean>;
  toggleExpand: (id: string) => void;
  // THÊM DÒNG NÀY: Trạng thái Sidebar
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      expandedFields: {},
      toggleExpand: (id) => set((state) => ({
        expandedFields: {
          ...state.expandedFields,
          [id]: state.expandedFields[id] !== undefined ? !state.expandedFields[id] : false
        }
      })),
      // Mặc định là không thu gọn
      isSidebarCollapsed: false, 
      toggleSidebar: () => set((state) => ({ 
        isSidebarCollapsed: !state.isSidebarCollapsed 
      })),
    }),
    { name: 'ui-settings-storage' } // Tên file lưu dưới LocalStorage
  )
);