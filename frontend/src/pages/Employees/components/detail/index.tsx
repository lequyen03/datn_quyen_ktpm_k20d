import React from 'react';
import { User, Briefcase, ShieldCheck, History } from 'lucide-react';
import { Tabs } from '@/components/common/Tabs';
import { InfoTab } from './components/InfoTab';
import { WorkTab } from './components/WorkTab';
import type { Employee } from '@/types/employee';
import { PermissionTab } from './components/PermissionTab';

export const EmployeeDetail: React.FC<{ employee: Employee }> = ({ employee }) => {
  const employeeTabs = [
    {
      id: 'info',
      label: 'Cá nhân',
      icon: User,
      content: <InfoTab employee={employee} />
    },
    {
      id: 'work',
      label: 'Công việc',
      icon: Briefcase,
      content: <WorkTab employee={employee} />
    },
    {
      id: 'permissions',
      label: 'Quyền hạn',
      icon: ShieldCheck,
      content: <PermissionTab employee={employee} />
    },
    {
      id: 'history',
      label: 'Lịch sử',
      icon: History,
      content: <div className="text-xs italic text-slate-400 p-8 text-center">Tính năng đang phát triển...</div>
    }
  ];

  const [activeTab, setActiveTab] = React.useState('info');

  return (
    <div className="">
      <Tabs 
        tabs={employeeTabs} 
        activeTab={activeTab} 
        onChange={setActiveTab} 
      />
    </div>
  );
};