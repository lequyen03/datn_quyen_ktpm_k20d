import React from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ElementType;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
  /**
   * keepMounted=true: Tất cả tab content luôn ở trong DOM, chỉ ẩn bằng CSS.
   * → Chuyển tab INSTANT vì DOM đã sẵn sàng.
   * → Mặc định: true
   */
  keepMounted?: boolean;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = "",
  keepMounted = true,
}) => {
  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Tab Headers */}
      <div className="sticky -top-6 z-10 bg-white dark:bg-slate-900 flex items-center gap-2 border-b border-slate-200 dark:border-white/10 mb-6 overflow-x-auto custom-scrollbar -mx-6 px-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase transition-all relative whitespace-nowrap
                ${isActive
                  ? "text-cyan-500"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"}`}
            >
              {Icon && <Icon size={14} />}
              {tab.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-500 animate-in fade-in zoom-in duration-300" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {keepMounted ? (
          // Giữ tất cả tab trong DOM, ẩn bằng CSS → chuyển tab 0ms
          tabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex-1 flex flex-col overflow-hidden ${tab.id === activeTab ? '' : 'hidden'}`}
            >
              {tab.content}
            </div>
          ))
        ) : (
          // Chế độ cũ: chỉ render tab đang active
          tabs.find(t => t.id === activeTab)?.content
        )}
      </div>
    </div>
  );
};