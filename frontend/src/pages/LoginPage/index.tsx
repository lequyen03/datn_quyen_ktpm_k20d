import React from 'react';
import { BrandingPanel } from './components/BrandingPanel';
import { LoginForm } from './components/LoginForm';

const LoginPage: React.FC = () => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950">
      <BrandingPanel />
      <LoginForm />
    </div>
  );
};

export default LoginPage;
