import React from 'react';
import { UserSession } from '../types';

interface NavbarProps {
  user: UserSession;
  activeModule: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenAIModal: () => void;
  aiAlertsCount: number;
  onOpenBackupModal: () => void;
  backupHistoryCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeModule,
  searchQuery,
  setSearchQuery,
  onOpenAIModal,
  aiAlertsCount,
  onOpenBackupModal,
  backupHistoryCount,
}) => {
  const getModuleTitle = (mod: string) => {
    switch (mod) {
      case 'dashboard':
        return 'Enterprise Dashboard';
      case 'booking':
        return 'Order Booking Sub-Tab';
      case 'sales':
      case 'dispatch':
        return 'Sales & Dispatch Monitor';
      case 'billing':
        return 'Billing & Receipt Console';
      case 'invoicing':
        return 'Commercial Tax Invoicing';
      case 'express-fleet':
        return 'Express Fleet & Route Network';
      case 'customers':
        return 'Customer Directory & Ledger';
      case 'vendors':
        return 'Vendor Management & AP/AR';
      case 'warehouse':
        return 'Warehouse & Batch Stock';
      case 'expiry':
        return 'Expiry & Quarantine Control';
      case 'pos':
        return 'POS Direct Sales Counter';
      case 'hr':
        return 'HR Management & Banking';
      case 'attendance':
        return 'Employee Attendance & Punch Terminal';
      case 'payroll':
        return 'Payroll & FBR Tax Slips';
      case 'ai-supervision':
        return 'AI Supervisory Network';
      case 'cyber-security':
        return 'Cyber Crime & System Security Shield';
      case 'reports':
        return 'Financial Expense Reports (FER)';
      default:
        return 'Module';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 flex-shrink-0">
      <div className="flex items-center space-x-4">
        <h2 className="text-lg font-bold text-slate-900">{getModuleTitle(activeModule)}</h2>
        <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-100 flex items-center space-x-1">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
          <span>Role: {user.role}</span>
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {/* Global Search Bar */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <i className="fa-solid fa-magnifying-glass text-xs"></i>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders, clients, items..."
            className="bg-slate-100 border border-slate-200 text-xs rounded-xl pl-9 pr-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
        </div>

        {/* Automated Database Backup Cron Button */}
        <button
          onClick={onOpenBackupModal}
          className="relative px-3 py-2 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all cursor-pointer flex items-center space-x-1.5"
          title="Open Database Backup & Cron Redundancy Manager"
        >
          <i className="fa-solid fa-server text-indigo-600"></i>
          <span className="hidden sm:inline">Backup Vault</span>
          <span className="bg-indigo-600 text-white font-mono text-[10px] font-black px-1.5 py-0.2 rounded-full">
            {backupHistoryCount}
          </span>
        </button>

        {/* AI Security Alert Bell */}
        <button
          onClick={onOpenAIModal}
          className="relative p-2.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
          title="Open AI Security Feed"
        >
          <i className="fa-solid fa-bell text-base"></i>
          {aiAlertsCount > 0 && (
            <>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
