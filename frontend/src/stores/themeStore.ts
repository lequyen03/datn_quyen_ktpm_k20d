import { create } from 'zustand';

interface ThemeState {
  isDark: boolean; // Dùng boolean chuẩn theo Header của bạn
  toggleTheme: () => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: false,

  toggleTheme: () => set((state) => {
    const newIsDark = !state.isDark;
    
    // Lưu vào LocalStorage để F5 không mất
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
    
    // Thêm/Xóa class 'dark' ở thẻ <html> để Tailwind nhận diện
    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    return { isDark: newIsDark };
  }),

  initTheme: () => {
    // Kiểm tra LocalStorage hoặc giao diện hệ điều hành của user
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    set({ isDark });
  }
}));