import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, Check, X, Settings, type LucideIcon } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';

interface Option {
  id: string | number;
  name: string;
}

interface SelectFieldProps {
  id: string; // ID duy nhất để Zustand nhận diện (Ví dụ: "dept-filter")
  label?: string;
  icon?: React.ReactNode;
  options: Option[];
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  required?: boolean;
  containerClassName?: string;
  isSearchable?: boolean;
  // Phần nâng cấp theo yêu cầu của bác
  showSettings?: boolean;
  SettingsIcon?: LucideIcon;
  onSettingsClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  id,
  label,
  icon,
  options,
  value,
  onChange,
  placeholder = "-- Chọn --",
  required = false,
  containerClassName = '',
  isSearchable = true,
  showSettings = false,
  SettingsIcon = Settings,
  onSettingsClick,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Lấy trạng thái thu gọn từ Zustand
  const { expandedFields, toggleExpand } = useUIStore();
  const isExpanded = expandedFields[id] !== false; // Mặc định là true nếu chưa có trong store

  const selectedOption = useMemo(() => 
    options.find(opt => String(opt.id) === String(value)), 
  [options, value]);

  const filteredOptions = useMemo(() => {
    return options.filter(opt => 
      opt.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) setSearchTerm('');
  }, [isOpen]);

  return (
    <div className={`relative ${containerClassName}`} ref={containerRef}>
      
      {/* 1. HEADER ROW: Label + Settings + Toggle */}
      {label && (
        <div className="flex items-center justify-between mb-2 px-1">
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => toggleExpand(id)}
          >
             <ChevronDown className={`w-3.5 h-3.5 text-cyan-500 transition-transform duration-300 ${!isExpanded ? '-rotate-90' : ''}`} />
             <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-2 cursor-pointer">
                {icon && <span className="opacity-70">{icon}</span>}
                {label} {required && <span className="text-rose-500">*</span>}
             </label>
          </div>

          {showSettings && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSettingsClick?.(e);
              }}
              className="p-1 text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 rounded-md transition-all"
            >
              <SettingsIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* 2. MAIN BODY: Chỉ hiển thị khi isExpanded = true */}
      {isExpanded && (
        <div className={`animate-in slide-in-from-top-1 duration-200 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
          {/* TRIGGER BUTTON */}
          <div 
            onClick={() => !disabled && setIsOpen(!isOpen)}
            className={`w-full px-4 py-2.5 bg-white/50 dark:bg-slate-800/40 border rounded-xl text-sm flex items-center justify-between transition-all duration-200 ${
              disabled ? 'cursor-not-allowed bg-slate-100 dark:bg-slate-900/50' : 'cursor-pointer'
            } ${
              isOpen 
                ? 'border-cyan-500 ring-2 ring-cyan-500/20' 
                : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
            }`}
          >
            <span className={`truncate ${selectedOption ? 'text-slate-800 dark:text-slate-100 font-medium' : 'text-slate-400'}`}>
              {selectedOption ? selectedOption.name : placeholder}
            </span>
            <div className="flex items-center gap-2">
              {value && !required && (
                <X 
                  className="w-4 h-4 text-slate-400 hover:text-rose-500 transition-colors" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange('');
                  }}
                />
              )}
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-cyan-500' : ''}`} />
            </div>
          </div>

          {/* DROPDOWN MENU */}
          {isOpen && (
            <div className="absolute z-[100] w-full mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 origin-top">
              {isSearchable && (
                <div className="p-2 border-b border-slate-100 dark:border-white/5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Tìm kiếm..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              )}

              <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5 space-y-0.5">
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => {
                        onChange(opt.id);
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                        String(opt.id) === String(value)
                          ? 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 font-bold'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="truncate">{opt.name}</span>
                      {String(opt.id) === String(value) && <Check className="w-4 h-4" />}
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-slate-400 text-xs italic">Không tìm thấy</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};