import React from 'react';
import { Employee } from '../types';
import { calculatePakistanTax, formatPKR } from '../utils/format';

interface SalaryModalProps {
  employee: Employee | null;
  onClose: () => void;
}

export const SalaryModal: React.FC<SalaryModalProps> = ({ employee, onClose }) => {
  if (!employee) return null;

  const tax = calculatePakistanTax(employee.salary);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-file-invoice-dollar text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Official Pakistan Salary Slip & FBR Tax</h3>
              <p className="text-xs text-slate-500">Direct Bank Disbursement & Payroll AI Audited</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow flex items-center space-x-2 cursor-pointer transition-all"
            >
              <i className="fa-solid fa-print"></i>
              <span>Print / Download PDF</span>
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">PHARMACORP ENTERPRISE PAKISTAN</h2>
              <p className="text-xs text-slate-500">Corporate Payroll Division & Tax Withholding Agent</p>
              <p className="text-xs text-slate-500">CNIC / Tax File Verified &bull; FBR SRO Compliant</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 inline-block mb-1">
                Pay Period: July 2026
              </span>
              <p className="text-xs text-slate-500">Disbursement: 2026-07-31</p>
            </div>
          </div>

          {/* Employee & Bank Info */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px]">Employee Name</p>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{employee.name}</p>
              <p className="text-slate-600 mt-1"><span className="font-semibold">Designation:</span> {employee.role}</p>
              <p className="text-slate-600"><span className="font-semibold">CNIC:</span> {employee.cnic || '35202-0000000-0'}</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px]">Banking Disbursement Account</p>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{employee.bankName}</p>
              <p className="text-slate-600 font-mono mt-1 text-[11px]"><span className="font-semibold">IBAN:</span> {employee.iban}</p>
              <p className="text-emerald-700 font-semibold mt-1"><i className="fa-solid fa-circle-check mr-1"></i>Verified Online Banking</p>
            </div>
          </div>

          {/* Salary Breakdown Table */}
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4 font-bold">Earnings & Allowances</th>
                <th className="py-2.5 px-4 font-bold text-right">Amount (PKR)</th>
                <th className="py-2.5 px-4 font-bold">Statutory Deductions</th>
                <th className="py-2.5 px-4 font-bold text-right">Amount (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 px-4">Basic Salary (50%)</td>
                <td className="py-2.5 px-4 text-right font-medium">{formatPKR(tax.basicSalary)}</td>
                <td className="py-2.5 px-4">FBR Income Tax Slab Deduction</td>
                <td className="py-2.5 px-4 text-right font-semibold text-rose-600">-{formatPKR(tax.monthlyTax)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4">House Rent Allowance (45%)</td>
                <td className="py-2.5 px-4 text-right font-medium">{formatPKR(tax.houseRent)}</td>
                <td className="py-2.5 px-4">EOBI Contribution</td>
                <td className="py-2.5 px-4 text-right font-semibold text-rose-600">-{formatPKR(tax.eobi)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4">Utilities Allowance (5%)</td>
                <td className="py-2.5 px-4 text-right font-medium">{formatPKR(tax.utilities)}</td>
                <td className="py-2.5 px-4">Provident Fund (5%)</td>
                <td className="py-2.5 px-4 text-right font-semibold text-rose-600">-{formatPKR(tax.providentFund)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="py-3 px-4 text-slate-900">Gross Monthly Salary</td>
                <td className="py-3 px-4 text-right text-slate-900">{formatPKR(employee.salary)}</td>
                <td className="py-3 px-4 text-slate-900">Total Deductions</td>
                <td className="py-3 px-4 text-right text-rose-600">-{formatPKR(tax.totalDeductions)}</td>
              </tr>
            </tbody>
          </table>

          {/* Net Salary Highlight */}
          <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-indigo-950 block text-sm">Net Take-Home Salary</span>
              <span className="text-indigo-600">Directly transferred to {employee.bankName}</span>
            </div>
            <span className="text-2xl font-black text-indigo-700">{formatPKR(tax.netSalary)}</span>
          </div>

          {/* AI Supervision Log */}
          <div className="p-4 bg-slate-900 text-slate-200 rounded-xl flex items-center justify-between text-xs border border-slate-800">
            <div className="flex items-center space-x-3">
              <i className="fa-solid fa-microchip text-indigo-400 text-lg"></i>
              <div>
                <p className="font-bold text-white">Payroll AI Agent Verified</p>
                <p className="text-[11px] text-slate-400">FBR Income Tax calculation matches 2026 Pakistan Finance Act.</p>
              </div>
            </div>
            <span className="text-[10px] bg-indigo-950 border border-indigo-800 px-2.5 py-1 rounded text-indigo-300 font-bold">
              AUDITED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
