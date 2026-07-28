import React from 'react';
import { UserSession } from '../types';

interface SidebarProps {
  user: UserSession;
  activeModule: string;
  setActiveModule: (module: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeModule,
  setActiveModule,
  onLogout,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie', cat: 'Core' },
    { id: 'booking', label: 'Order Booking', icon: 'fa-cart-plus', cat: 'Core' },
    { id: 'dispatch', label: 'AI Dispatch & Delivery', icon: 'fa-truck-fast', cat: 'Core' },
    { id: 'express-fleet', label: 'Express Fleet & Routes', icon: 'fa-van-shuttle', cat: 'Core' },
    { id: 'customers', label: 'Customers & Accounts Receivable', icon: 'fa-users', cat: 'Ledgers' },
    { id: 'vendors', label: 'Vendors & Accounts Payable', icon: 'fa-truck-field', cat: 'Ledgers' },
    { id: 'billing', label: 'Billing & AI Expense', icon: 'fa-receipt', cat: 'Ledgers' },
    { id: 'invoicing', label: 'Simplified Tax Invoicing', icon: 'fa-file-invoice-dollar', cat: 'Ledgers' },
    { id: 'warehouse', label: 'Warehouse & Racks', icon: 'fa-warehouse', cat: 'Warehouse & Sales' },
    { id: 'expiry', label: 'Expiry & Quarantine', icon: 'fa-triangle-exclamation', cat: 'Warehouse & Sales' },
    { id: 'pos', label: 'POS Direct Sale', icon: 'fa-cash-register', cat: 'Warehouse & Sales' },
    { id: 'hr', label: 'HR Directory & Banking', icon: 'fa-id-badge', cat: 'HR & Payroll' },
    { id: 'attendance', label: 'Daily Attendance Tracker', icon: 'fa-calendar-check', cat: 'HR & Payroll' },
    { id: 'payroll', label: 'Payroll & FBR Slips', icon: 'fa-money-check-dollar', cat: 'HR & Payroll' },
    { id: 'ai-supervision', label: 'AI Security Feed', icon: 'fa-microchip', cat: 'Reports & AI' },
    { id: 'cyber-security', label: 'Cyber Security & Shield', icon: 'fa-shield-cat', cat: 'Reports & AI' },
    { id: 'reports', label: 'Financial Expense Reports (FER)', icon: 'fa-chart-column', cat: 'Reports & AI' },
  ];

  const isAllowed = (id: string) => {
    if (!user || !user.allowedModules || user.allowedModules.length === 0) return true;
    if (id === 'attendance' && user.allowedModules.includes('hr')) return true;
    return user.allowedModules.includes(id);
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 flex-shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md shadow-indigo-600/30">
            <i className="fa-solid fa-pills text-lg"></i>
          </div>
          <div>
            <span className="font-extrabold text-white text-sm tracking-wide">PharmaCorp</span>
            <span className="block text-[10px] text-indigo-400 uppercase tracking-widest font-bold">
              Enterprise ERP
            </span>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 text-xs">
        {['Core', 'Ledgers', 'Warehouse & Sales', 'HR & Payroll', 'Reports & AI'].map((cat) => {
          const catItems = navItems.filter((item) => item.cat === cat && isAllowed(item.id));
          if (catItems.length === 0) return null;

          return (
            <div key={cat} className="pt-2 first:pt-0">
              <div className="text-[10px] font-extrabold text-slate-500 uppercase px-3 mb-2 tracking-wider">
                {cat}
              </div>
              {catItems.map((item) => {
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveModule(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    <i className={`fa-solid ${item.icon} w-5 text-indigo-400 text-sm`}></i>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-300 font-bold text-xs flex-shrink-0">
            {user.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-indigo-400 truncate font-semibold">{user.role}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sign Out"
          className="text-slate-400 hover:text-rose-400 p-2 transition-colors cursor-pointer"
        >
          <i className="fa-solid fa-power-off text-sm"></i>
        </button>
      </div>
    </aside>
  );
};
