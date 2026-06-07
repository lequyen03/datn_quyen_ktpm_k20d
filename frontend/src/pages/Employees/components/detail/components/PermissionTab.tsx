// pages/Employees/components/detail/components/PermissionTab.tsx
import React from 'react';
import { Shield, CheckCircle2 } from 'lucide-react';
import type { Employee } from '@/types/employee';

export const PermissionTab: React.FC<{ employee: Employee }> = ({ employee }) => (
  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
    <h5 className="text-xs font-bold text-rose-600 flex items-center gap-2 px-2">
      <Shield size={14} /> QUYỀN HẠN HỆ THỐNG ĐÃ CẤP
    </h5>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {employee.permissions.length > 0 ? (
        employee.permissions.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl shadow-sm"
          >
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{p.name}</span>
              <span className="text-[10px] font-mono text-slate-400 uppercase">{p.code}</span>
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-2 p-8 text-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl text-slate-400 italic text-sm">
          Nhân viên này chưa được phân quyền
        </div>
      )}
    </div>
  </div>
);