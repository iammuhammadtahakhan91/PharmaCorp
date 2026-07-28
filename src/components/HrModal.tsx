import React, { useState, useEffect } from 'react';
import { Employee } from '../types';

interface HrModalProps {
  isOpen: boolean;
  employeeToEdit: Employee | null;
  onClose: () => void;
  onSave: (empData: Partial<Employee>, isEdit: boolean) => void;
}

export const HrModal: React.FC<HrModalProps> = ({
  isOpen,
  employeeToEdit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [bankName, setBankName] = useState('');
  const [iban, setIban] = useState('');
  const [salary, setSalary] = useState(100000);
  const [overtimePkr, setOvertimePkr] = useState(0);
  const [holidayPayPkr, setHolidayPayPkr] = useState(0);
  const [bonusPkr, setBonusPkr] = useState(0);
  const [status, setStatus] = useState<'Active' | 'Leave'>('Active');
  const [cnic, setCnic] = useState('');

  useEffect(() => {
    if (employeeToEdit) {
      setName(employeeToEdit.name);
      setRole(employeeToEdit.role);
      setBankName(employeeToEdit.bankName);
      setIban(employeeToEdit.iban);
      setSalary(employeeToEdit.salary);
      setOvertimePkr(employeeToEdit.overtimePkr || 0);
      setHolidayPayPkr(employeeToEdit.holidayPayPkr || 0);
      setBonusPkr(employeeToEdit.bonusPkr || 0);
      setStatus(employeeToEdit.status);
      setCnic(employeeToEdit.cnic || '');
    } else {
      setName('');
      setRole('Sales Field Officer');
      setBankName('Meezan Bank Ltd');
      setIban('PK36MEZN0000001234567890');
      setSalary(150000);
      setOvertimePkr(0);
      setHolidayPayPkr(0);
      setBonusPkr(0);
      setStatus('Active');
      setCnic('35202-1234567-1');
    }
  }, [employeeToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        id: employeeToEdit ? employeeToEdit.id : `EMP-${Math.floor(100 + Math.random() * 900)}`,
        name: name.trim(),
        role,
        bankName,
        iban,
        salary: Number(salary),
        overtimePkr: Number(overtimePkr),
        holidayPayPkr: Number(holidayPayPkr),
        bonusPkr: Number(bonusPkr),
        status,
        cnic,
      },
      !!employeeToEdit
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-id-badge text-lg"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                {employeeToEdit ? 'Edit Employee Record' : 'Register New Employee'}
              </h3>
              <p className="text-xs text-slate-500">Monitored by HR AI Agent</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Employee Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Imran Malik"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Designation / Role</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Sales Field Officer"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">CNIC Number</label>
              <input
                type="text"
                required
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="35202-1234567-1"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Meezan Bank Ltd"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Base Monthly Salary (PKR)</label>
              <input
                type="number"
                required
                min="20000"
                value={salary}
                onChange={(e) => setSalary(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Overtime Pay (PKR)</label>
              <input
                type="number"
                min="0"
                value={overtimePkr}
                onChange={(e) => setOvertimePkr(Number(e.target.value))}
                placeholder="e.g. 15000"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Holiday Duty (PKR)</label>
              <input
                type="number"
                min="0"
                value={holidayPayPkr}
                onChange={(e) => setHolidayPayPkr(Number(e.target.value))}
                placeholder="e.g. 8000"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bonus Pay (PKR)</label>
              <input
                type="number"
                min="0"
                value={bonusPkr}
                onChange={(e) => setBonusPkr(Number(e.target.value))}
                placeholder="e.g. 25000"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bank Account IBAN Number</label>
            <input
              type="text"
              required
              value={iban}
              onChange={(e) => setIban(e.target.value)}
              placeholder="PK36MEZN0000001234567890"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Employment Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Active' | 'Leave')}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Active">Active Duty</option>
              <option value="Leave">On Leave</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              {employeeToEdit ? 'Save Employee' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
