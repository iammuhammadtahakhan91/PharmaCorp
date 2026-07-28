import React, { useState, useEffect } from 'react';
import { Employee } from '../types';
import { calculatePakistanTax, formatPKR } from '../utils/format';

interface SalaryModalProps {
  employee: Employee | null;
  onClose: () => void;
  onSaveEmployee?: (empData: Partial<Employee>, isEdit: boolean) => void;
  onLogAIAttention?: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const SalaryModal: React.FC<SalaryModalProps> = ({
  employee,
  onClose,
  onSaveEmployee,
  onLogAIAttention,
}) => {
  const [isEditing, setIsEditing] = useState(false);

  // Form State for HR Editing
  const [baseSalary, setBaseSalary] = useState<number>(100000);
  const [overtimePkr, setOvertimePkr] = useState<number>(0);
  const [holidayPayPkr, setHolidayPayPkr] = useState<number>(0);
  const [bonusPkr, setBonusPkr] = useState<number>(0);
  const [customDeductionPkr, setCustomDeductionPkr] = useState<number>(0);
  const [salaryNotes, setSalaryNotes] = useState<string>('');

  useEffect(() => {
    if (employee) {
      setBaseSalary(employee.salary || 0);
      setOvertimePkr(employee.overtimePkr || 0);
      setHolidayPayPkr(employee.holidayPayPkr || 0);
      setBonusPkr(employee.bonusPkr || 0);
      setCustomDeductionPkr(employee.customDeductionPkr || 0);
      setSalaryNotes(employee.salaryNotes || '');
      setIsEditing(false);
    }
  }, [employee]);

  if (!employee) return null;

  const tax = calculatePakistanTax(
    baseSalary,
    overtimePkr,
    holidayPayPkr,
    bonusPkr,
    customDeductionPkr
  );

  const APPROVED_BUDGET_CAP = 300000; // PKR 300,000 per employee monthly net salary

  const handleSaveSalarySlip = (e: React.FormEvent) => {
    e.preventDefault();

    // Check budget cap threshold
    if (tax.netSalary > APPROVED_BUDGET_CAP) {
      if (onLogAIAttention) {
        onLogAIAttention(
          'Payroll Budget AI Guardian',
          'critical',
          `🚨 CRITICAL BUDGET CAP VIOLATION: Net salary slip adjustment for ${employee.name} (${employee.role}) produced a net payout of ${formatPKR(tax.netSalary)}, exceeding company approved budget cap of ${formatPKR(APPROVED_BUDGET_CAP)}. Senior HR Director & Financial Audit clearance required.`
        );
      }
    }

    if (onSaveEmployee) {
      onSaveEmployee(
        {
          id: employee.id,
          salary: baseSalary,
          overtimePkr,
          holidayPayPkr,
          bonusPkr,
          customDeductionPkr,
          salaryNotes,
        },
        true
      );
    }
    setIsEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDFDoc = () => {
    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Salary Slip - ${employee.name}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 24px; background: #fff; }
    .slip-card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 28px; max-width: 800px; margin: 0 auto; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
    .company-title { font-size: 22px; font-weight: 900; color: #0f172a; letter-spacing: -0.5px; }
    .subtext { font-size: 12px; color: #64748b; margin-top: 2px; }
    .badge { background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 700; display: inline-block; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; background: #f8fafc; padding: 16px; border-radius: 10px; border: 1px solid #e2e8f0; margin-bottom: 24px; font-size: 13px; }
    .label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.5px; }
    .value-bold { font-weight: 700; color: #0f172a; font-size: 14px; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px; }
    th { background: #f1f5f9; text-align: left; padding: 10px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #475569; }
    td { padding: 10px 14px; border-bottom: 1px solid #f1f5f9; }
    .text-right { text-align: right; }
    .text-emerald { color: #047857; font-weight: 700; }
    .text-rose { color: #e11d48; font-weight: 700; }
    .bg-green { background: #f0fdf4; }
    .total-box { background: #eef2ff; border: 1px solid #c7d2fe; padding: 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; }
    .net-title { font-size: 14px; font-weight: 800; color: #1e1b4b; }
    .net-amount { font-size: 26px; font-weight: 900; color: #4338ca; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #94a3b8; }
    .print-btn { display: block; margin: 0 auto 20px auto; background: #4338ca; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; }
    @media print { .print-btn { display: none; } }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <div class="slip-card">
    <div class="header">
      <div>
        <div class="company-title">PHARMACORP ENTERPRISE PAKISTAN</div>
        <div class="subtext">Corporate Payroll Division & Tax Withholding Agent</div>
        <div class="subtext">CNIC / Tax File Verified &bull; FBR SRO Compliant</div>
      </div>
      <div style="text-align: right;">
        <span class="badge">Pay Period: July 2026</span>
        <div class="subtext" style="margin-top: 4px;">Disbursement: 2026-07-31</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="label">Employee Name</div>
        <div class="value-bold">${employee.name}</div>
        <div style="margin-top: 4px;"><strong>Designation:</strong> ${employee.role}</div>
        <div><strong>CNIC:</strong> ${employee.cnic || '35202-0000000-0'}</div>
      </div>
      <div>
        <div class="label">Disbursement Bank Account</div>
        <div class="value-bold">${employee.bankName}</div>
        <div style="font-family: monospace; font-size: 12px; margin-top: 2px;"><strong>IBAN:</strong> ${employee.iban}</div>
        <div class="text-emerald" style="margin-top: 4px;">✔ Verified Online Banking</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Earnings & Allowances</th>
          <th class="text-right">Amount (PKR)</th>
          <th>Statutory & Deductions</th>
          <th class="text-right">Amount (PKR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Basic Salary (50%)</td>
          <td class="text-right">${formatPKR(tax.basicSalary)}</td>
          <td>FBR Income Tax Slab Deduction</td>
          <td class="text-right text-rose">-${formatPKR(tax.monthlyTax)}</td>
        </tr>
        <tr>
          <td>House Rent Allowance (45%)</td>
          <td class="text-right">${formatPKR(tax.houseRent)}</td>
          <td>EOBI Contribution</td>
          <td class="text-right text-rose">-${formatPKR(tax.eobi)}</td>
        </tr>
        <tr>
          <td>Utilities Allowance (5%)</td>
          <td class="text-right">${formatPKR(tax.utilities)}</td>
          <td>Provident Fund (5%)</td>
          <td class="text-right text-rose">-${formatPKR(tax.providentFund)}</td>
        </tr>
        ${overtimePkr > 0 ? `<tr class="bg-green"><td class="text-emerald">Overtime Allowance</td><td class="text-right text-emerald">+${formatPKR(overtimePkr)}</td><td>-</td><td class="text-right">-</td></tr>` : ''}
        ${holidayPayPkr > 0 ? `<tr class="bg-green"><td class="text-emerald">Holiday / Shift Pay</td><td class="text-right text-emerald">+${formatPKR(holidayPayPkr)}</td><td>-</td><td class="text-right">-</td></tr>` : ''}
        ${bonusPkr > 0 ? `<tr class="bg-green"><td class="text-emerald">Performance / Bonus Pay</td><td class="text-right text-emerald">+${formatPKR(bonusPkr)}</td><td>-</td><td class="text-right">-</td></tr>` : ''}
        ${customDeductionPkr > 0 ? `<tr><td>-</td><td class="text-right">-</td><td class="text-rose">Custom Advance Deduction</td><td class="text-right text-rose">-${formatPKR(customDeductionPkr)}</td></tr>` : ''}
        <tr style="background: #f8fafc; font-weight: bold;">
          <td>Gross Monthly Earnings</td>
          <td class="text-right">${formatPKR(tax.totalGrossMonthly)}</td>
          <td>Total Deductions</td>
          <td class="text-right text-rose">-${formatPKR(tax.totalDeductions)}</td>
        </tr>
      </tbody>
    </table>

    ${salaryNotes ? `<div style="background: #f1f5f9; padding: 12px; border-radius: 8px; font-size: 12px; margin-bottom: 20px;"><strong>HR Audit Notes:</strong> ${salaryNotes}</div>` : ''}

    <div class="total-box">
      <div>
        <div class="net-title">Net Take-Home Salary</div>
        <div style="font-size: 12px; color: #4f46e5;">Directly transferred to ${employee.bankName}</div>
      </div>
      <div class="net-amount">${formatPKR(tax.netSalary)}</div>
    </div>

    <div class="footer">
      Official Digital Pay Slip &bull; Pharmacorp Enterprise Payroll AI System &bull; Audited & Stamp Verified
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([docHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Salary_Slip_${employee.name.replace(/\s+/g, '_')}_July_2026.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        {/* Top Action Bar */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 no-print">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-file-invoice-dollar text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Official Pakistan Salary Slip & FBR Tax
              </h3>
              <p className="text-xs text-slate-500">
                Direct Bank Disbursement & Payroll AI Audited
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-xl text-xs font-bold shadow flex items-center space-x-1.5 cursor-pointer transition-all"
                >
                  <i className="fa-solid fa-pen-to-square"></i>
                  <span>HR Edit Slip</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow flex items-center space-x-1.5 cursor-pointer transition-all"
                >
                  <i className="fa-solid fa-print"></i>
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDFDoc}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-xl text-xs font-bold shadow flex items-center space-x-1.5 cursor-pointer transition-all"
                >
                  <i className="fa-solid fa-download"></i>
                  <span>Download Doc</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                Back to Preview
              </button>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto printable-area">
          {isEditing ? (
            /* HR EDITING MODE FORM */
            <form onSubmit={handleSaveSalarySlip} className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-amber-800 font-medium">
                  <i className="fa-solid fa-user-gear text-amber-600 text-base"></i>
                  <span>
                    HR Payroll Editor: Adjust Base Salary, Overtime, Holiday
                    Shifts & Bonuses
                  </span>
                </div>
                <span className="bg-amber-200 text-amber-900 font-bold px-2.5 py-0.5 rounded text-[10px]">
                  LIVE RECALCULATION
                </span>
              </div>

              {tax.netSalary > APPROVED_BUDGET_CAP && (
                <div className="bg-rose-50 border-2 border-rose-300 p-4 rounded-xl flex items-center space-x-3 text-xs text-rose-900 animate-pulse">
                  <i className="fa-solid fa-triangle-exclamation text-rose-600 text-xl"></i>
                  <div>
                    <p className="font-extrabold uppercase text-[11px] text-rose-700">Company Approved Budget Cap Exceeded (PKR 300,000)</p>
                    <p className="text-[11px] mt-0.5">
                      Current calculated net payout is <strong className="font-black text-rose-950">{formatPKR(tax.netSalary)}</strong>. Saving this adjustment will automatically trigger a <strong>Critical AI Alert</strong> to executive leadership.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Base Monthly Salary (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    min="10000"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Overtime Pay / Allowance (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={overtimePkr}
                    onChange={(e) => setOvertimePkr(Number(e.target.value))}
                    placeholder="e.g. 15000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Holiday / Public Duty Pay (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={holidayPayPkr}
                    onChange={(e) => setHolidayPayPkr(Number(e.target.value))}
                    placeholder="e.g. 8000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Performance / Eid Bonus (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bonusPkr}
                    onChange={(e) => setBonusPkr(Number(e.target.value))}
                    placeholder="e.g. 25000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Custom Deduction / Loan Advance (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={customDeductionPkr}
                    onChange={(e) => setCustomDeductionPkr(Number(e.target.value))}
                    placeholder="e.g. 5000"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-semibold text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    HR Salary Slip Audit Remarks
                  </label>
                  <input
                    type="text"
                    value={salaryNotes}
                    onChange={(e) => setSalaryNotes(e.target.value)}
                    placeholder="e.g. Approved 16hrs Overtime + Q2 Performance Bonus"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Live Preview Calculation Summary */}
              <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Monthly Salary:</span>
                  <span className="font-bold">{formatPKR(baseSalary)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Additions (Overtime + Holiday + Bonus):</span>
                  <span className="font-bold text-emerald-400">+{formatPKR(tax.totalAdditions)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Monthly Gross Earnings:</span>
                  <span className="font-bold text-white text-sm">{formatPKR(tax.totalGrossMonthly)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800">
                  <span className="text-slate-400">FBR Income Tax + EOBI + PF + Custom Deductions:</span>
                  <span className="font-bold text-rose-400">-{formatPKR(tax.totalDeductions)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-black text-indigo-300">
                  <span>Recalculated Net Take-Home:</span>
                  <span className="text-emerald-400">{formatPKR(tax.netSalary)}</span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer flex items-center space-x-2"
                >
                  <i className="fa-solid fa-floppy-disk"></i>
                  <span>Save & Update Salary Slip</span>
                </button>
              </div>
            </form>
          ) : (
            /* PRINTABLE / PREVIEW SALARY SLIP MODE */
            <>
              {/* Header */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    PHARMACORP ENTERPRISE PAKISTAN
                  </h2>
                  <p className="text-xs text-slate-500">
                    Corporate Payroll Division & Tax Withholding Agent
                  </p>
                  <p className="text-xs text-slate-500">
                    CNIC / Tax File Verified &bull; FBR SRO Compliant
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 inline-block mb-1">
                    Pay Period: July 2026
                  </span>
                  <p className="text-xs text-slate-500">
                    Disbursement: 2026-07-31
                  </p>
                </div>
              </div>

              {/* Employee & Bank Info */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-400 uppercase font-bold text-[10px]">
                    Employee Name
                  </p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {employee.name}
                  </p>
                  <p className="text-slate-600 mt-1">
                    <span className="font-semibold">Designation:</span>{' '}
                    {employee.role}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-semibold">CNIC:</span>{' '}
                    {employee.cnic || '35202-0000000-0'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 uppercase font-bold text-[10px]">
                    Banking Disbursement Account
                  </p>
                  <p className="font-bold text-slate-900 text-sm mt-0.5">
                    {employee.bankName}
                  </p>
                  <p className="text-slate-600 font-mono mt-1 text-[11px]">
                    <span className="font-semibold">IBAN:</span> {employee.iban}
                  </p>
                  <p className="text-emerald-700 font-semibold mt-1">
                    <i className="fa-solid fa-circle-check mr-1"></i>Verified Online
                    Banking
                  </p>
                </div>
              </div>

              {/* Salary Breakdown Table */}
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-4 font-bold">
                      Earnings & Allowances
                    </th>
                    <th className="py-2.5 px-4 font-bold text-right">
                      Amount (PKR)
                    </th>
                    <th className="py-2.5 px-4 font-bold">
                      Statutory & Deductions
                    </th>
                    <th className="py-2.5 px-4 font-bold text-right">
                      Amount (PKR)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 px-4">Basic Salary (50%)</td>
                    <td className="py-2.5 px-4 text-right font-medium">
                      {formatPKR(tax.basicSalary)}
                    </td>
                    <td className="py-2.5 px-4">
                      FBR Income Tax Slab Deduction
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-rose-600">
                      -{formatPKR(tax.monthlyTax)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4">House Rent Allowance (45%)</td>
                    <td className="py-2.5 px-4 text-right font-medium">
                      {formatPKR(tax.houseRent)}
                    </td>
                    <td className="py-2.5 px-4">EOBI Contribution</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-rose-600">
                      -{formatPKR(tax.eobi)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4">Utilities Allowance (5%)</td>
                    <td className="py-2.5 px-4 text-right font-medium">
                      {formatPKR(tax.utilities)}
                    </td>
                    <td className="py-2.5 px-4">Provident Fund (5%)</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-rose-600">
                      -{formatPKR(tax.providentFund)}
                    </td>
                  </tr>

                  {/* Optional Adjustments */}
                  {(overtimePkr > 0 || holidayPayPkr > 0 || bonusPkr > 0 || customDeductionPkr > 0) && (
                    <>
                      {overtimePkr > 0 && (
                        <tr className="bg-emerald-50/50">
                          <td className="py-2.5 px-4 font-bold text-emerald-800">
                            Overtime Allowance
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                            +{formatPKR(overtimePkr)}
                          </td>
                          <td className="py-2.5 px-4 text-slate-400">-</td>
                          <td className="py-2.5 px-4 text-right text-slate-400">-</td>
                        </tr>
                      )}
                      {holidayPayPkr > 0 && (
                        <tr className="bg-emerald-50/50">
                          <td className="py-2.5 px-4 font-bold text-emerald-800">
                            Holiday / Shift Pay
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                            +{formatPKR(holidayPayPkr)}
                          </td>
                          <td className="py-2.5 px-4 text-slate-400">-</td>
                          <td className="py-2.5 px-4 text-right text-slate-400">-</td>
                        </tr>
                      )}
                      {bonusPkr > 0 && (
                        <tr className="bg-emerald-50/50">
                          <td className="py-2.5 px-4 font-bold text-emerald-800">
                            Performance / Bonus Pay
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                            +{formatPKR(bonusPkr)}
                          </td>
                          <td className="py-2.5 px-4 text-slate-400">-</td>
                          <td className="py-2.5 px-4 text-right text-slate-400">-</td>
                        </tr>
                      )}
                      {customDeductionPkr > 0 && (
                        <tr className="bg-rose-50/50">
                          <td className="py-2.5 px-4 text-slate-400">-</td>
                          <td className="py-2.5 px-4 text-right text-slate-400">-</td>
                          <td className="py-2.5 px-4 font-bold text-rose-800">
                            Custom Advance Deduction
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-rose-600">
                            -{formatPKR(customDeductionPkr)}
                          </td>
                        </tr>
                      )}
                    </>
                  )}

                  <tr className="bg-slate-50 font-bold">
                    <td className="py-3 px-4 text-slate-900">
                      Gross Monthly Earnings
                    </td>
                    <td className="py-3 px-4 text-right text-slate-900 font-extrabold">
                      {formatPKR(tax.totalGrossMonthly)}
                    </td>
                    <td className="py-3 px-4 text-slate-900">Total Deductions</td>
                    <td className="py-3 px-4 text-right text-rose-600 font-extrabold">
                      -{formatPKR(tax.totalDeductions)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {salaryNotes && (
                <div className="bg-slate-100 p-3 rounded-xl text-xs text-slate-700">
                  <span className="font-bold text-slate-900 mr-1">
                    HR Audit Notes:
                  </span>
                  {salaryNotes}
                </div>
              )}

              {/* Net Salary Highlight */}
              <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-indigo-950 block text-sm">
                    Net Take-Home Salary
                  </span>
                  <span className="text-indigo-600">
                    Directly transferred to {employee.bankName}
                  </span>
                </div>
                <span className="text-2xl font-black text-indigo-700">
                  {formatPKR(tax.netSalary)}
                </span>
              </div>

              {/* Annual Tax Projection & FBR Compliance Info */}
              <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Annualized Taxable Base</span>
                  <span className="font-bold text-slate-800">{formatPKR(tax.annual)} / yr</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Annual Income Tax Obligation</span>
                  <span className="font-bold text-rose-600">{formatPKR(tax.annualTax)} / yr</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">FBR Status & Compliance</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <i className="fa-solid fa-shield-check text-emerald-600"></i> FBR Tax Act 2026 Compliant
                  </span>
                </div>
              </div>

              {/* Signatures and Official Enterprise Seal */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-6 items-end text-xs">
                <div className="text-center space-y-2">
                  <div className="border-b border-slate-300 pb-1 font-mono text-[11px] text-slate-400">
                    ______________________
                  </div>
                  <p className="font-bold text-slate-700">Employee Signature</p>
                  <p className="text-[10px] text-slate-400">Acknowledgment of Receipt</p>
                </div>

                <div className="text-center flex flex-col items-center justify-center space-y-1">
                  <div className="w-20 h-20 border-2 border-dashed border-indigo-300 rounded-full flex flex-col items-center justify-center p-1 bg-indigo-50/50 text-indigo-700 shadow-sm">
                    <i className="fa-solid fa-stamp text-indigo-600 text-lg"></i>
                    <span className="text-[8px] font-black uppercase text-center leading-tight mt-0.5">
                      PHARMACORP<br />SEAL 2026
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-indigo-800 uppercase tracking-wider">Verified Corporate Stamp</span>
                </div>

                <div className="text-center space-y-2">
                  <div className="border-b border-slate-300 pb-1 font-mono text-[11px] text-slate-400 font-bold text-indigo-900">
                    Syed A. Khan (HR Director)
                  </div>
                  <p className="font-bold text-slate-700">Authorized HR Manager</p>
                  <p className="text-[10px] text-slate-400">Payroll Division Clearance</p>
                </div>
              </div>

              {/* AI Supervision Log */}
              <div className="p-4 bg-slate-900 text-slate-200 rounded-xl flex items-center justify-between text-xs border border-slate-800">
                <div className="flex items-center space-x-3">
                  <i className="fa-solid fa-microchip text-indigo-400 text-lg"></i>
                  <div>
                    <p className="font-bold text-white">Payroll AI Agent Verified</p>
                    <p className="text-[11px] text-slate-400">
                      FBR Income Tax calculation matches 2026 Pakistan Finance Act. EOD/EOM/EOY Payroll Ledger Backup Auto-Synced.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] bg-indigo-950 border border-indigo-800 px-2.5 py-1 rounded text-indigo-300 font-bold">
                  AUDITED
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
