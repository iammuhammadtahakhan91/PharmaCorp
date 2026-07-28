import React, { useState } from 'react';
import { Employee, SalaryRecord } from '../types';
import { formatPKR } from '../utils/format';

interface SalaryHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  salaryRecords: SalaryRecord[];
  employees: Employee[];
  onViewSlip: (record: SalaryRecord) => void;
  onAddHistoricalRecord?: (record: SalaryRecord) => void;
  onDownloadCSV: (filename: string, rows: string[][]) => void;
}

export const SalaryHistoryModal: React.FC<SalaryHistoryModalProps> = ({
  isOpen,
  onClose,
  salaryRecords,
  employees,
  onViewSlip,
  onAddHistoricalRecord,
  onDownloadCSV,
}) => {
  // Filter states
  const [selectedEmpId, setSelectedEmpId] = useState<string>('ALL');
  const [selectedPayPeriod, setSelectedPayPeriod] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('2026-01-01');
  const [endDate, setEndDate] = useState<string>('2026-12-31');

  // New Record Form toggle
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newEmpId, setNewEmpId] = useState<string>(employees[0]?.id || '');
  const [newPayPeriod, setNewPayPeriod] = useState<string>('June 2026');
  const [newDisbursementDate, setNewDisbursementDate] = useState<string>('2026-06-30');
  const [newBaseSalary, setNewBaseSalary] = useState<number>(180000);
  const [newOvertime, setNewOvertime] = useState<number>(10000);
  const [newBonus, setNewBonus] = useState<number>(5000);
  const [newDeductions, setNewDeductions] = useState<number>(0);
  const [newNotes, setNewNotes] = useState<string>('Historical payroll record import');

  if (!isOpen) return null;

  // Filtered salary history
  const filteredRecords = salaryRecords.filter((rec) => {
    if (selectedEmpId !== 'ALL' && rec.employeeId !== selectedEmpId) return false;
    if (selectedPayPeriod !== 'ALL' && rec.payPeriod !== selectedPayPeriod) return false;
    if (selectedType === 'MANUAL' && !rec.isManualAdjustment) return false;
    if (selectedType === 'AUTOMATED' && rec.isManualAdjustment) return false;

    // Date range filter
    if (rec.date) {
      if (rec.date < startDate || rec.date > endDate) return false;
    }
    return true;
  });

  // Calculate totals for filtered range
  const totalNetDisbursed = filteredRecords.reduce((acc, r) => acc + r.netSalary, 0);
  const totalTaxWithheld = filteredRecords.reduce((acc, r) => acc + r.taxDeduction, 0);
  const manualCount = filteredRecords.filter((r) => r.isManualAdjustment).length;

  const handleExportCSV = () => {
    const rows = [
      [
        'Record ID',
        'Pay Period',
        'Disbursement Date',
        'Employee ID',
        'Employee Name',
        'Base Salary PKR',
        'Overtime PKR',
        'Bonus PKR',
        'Gross Salary PKR',
        'FBR Tax Withheld PKR',
        'Total Deductions PKR',
        'Net Salary Disbursed PKR',
        'Adjustment Type',
        'Notes',
      ],
      ...filteredRecords.map((r) => [
        r.id,
        r.payPeriod,
        r.date,
        r.employeeId,
        `"${r.employeeName}"`,
        r.baseSalary.toString(),
        r.overtimePkr.toString(),
        r.bonusPkr.toString(),
        r.grossSalary.toString(),
        r.taxDeduction.toString(),
        r.totalDeductions.toString(),
        r.netSalary.toString(),
        r.isManualAdjustment ? 'Manual HR Adjustment' : 'Automated Payroll Run',
        `"${r.salaryNotes || ''}"`,
      ]),
    ];
    onDownloadCSV(`Employee_Salary_History_${startDate}_to_${endDate}.csv`, rows);
  };

  const handleCreateHistoricalRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((e) => e.id === newEmpId);
    if (!emp) return;

    const gross = newBaseSalary + newOvertime + newBonus;
    const approxTax = Math.round(gross * 0.08); // simple slab approximation for manual entry
    const totalDeductions = approxTax + 1500 + newDeductions;
    const net = gross - totalDeductions;

    const newRecord: SalaryRecord = {
      id: `SAL-HIST-${Date.now().toString().slice(-5)}`,
      employeeId: emp.id,
      employeeName: emp.name,
      payPeriod: newPayPeriod,
      date: newDisbursementDate,
      baseSalary: newBaseSalary,
      overtimePkr: newOvertime,
      holidayPayPkr: 0,
      bonusPkr: newBonus,
      customDeductionPkr: newDeductions,
      grossSalary: gross,
      taxDeduction: approxTax,
      eobiDeduction: 1000,
      pfDeduction: 500,
      totalDeductions,
      netSalary: net,
      salaryNotes: newNotes,
      isManualAdjustment: true,
    };

    if (onAddHistoricalRecord) {
      onAddHistoricalRecord(newRecord);
    }
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-slate-900 text-white rounded-3xl border border-slate-700/80 shadow-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-600/30 text-indigo-400 rounded-2xl border border-indigo-500/30">
              <i className="fa-solid fa-clock-rotate-left text-2xl"></i>
            </div>
            <div>
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                Employee Historical Salary Ledger & Payroll Audit
                <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold px-3 py-1 rounded-full border border-indigo-500/30">
                  Date Range Filter Enabled
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect past monthly pay slips, FBR tax withholdings, and manual payroll adjustments across custom date windows.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            >
              <i className={`fa-solid ${showAddForm ? 'fa-xmark' : 'fa-plus'}`}></i>
              <span>{showAddForm ? 'Close Add Form' : 'Add Historical Slip'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
          </div>
        </div>

        {/* Add Historical Record Collapsible Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateHistoricalRecord}
            className="p-5 bg-slate-800/90 border-b border-slate-700 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
          >
            <div>
              <label className="block text-slate-400 font-bold mb-1">Select Employee:</label>
              <select
                value={newEmpId}
                onChange={(e) => setNewEmpId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white font-bold"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.id} - {emp.name} ({emp.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Pay Period & Date:</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newPayPeriod}
                  onChange={(e) => setNewPayPeriod(e.target.value)}
                  placeholder="e.g. May 2026"
                  className="w-1/2 bg-slate-900 border border-slate-700 rounded-xl p-2 text-white font-mono"
                  required
                />
                <input
                  type="date"
                  value={newDisbursementDate}
                  onChange={(e) => setNewDisbursementDate(e.target.value)}
                  className="w-1/2 bg-slate-900 border border-slate-700 rounded-xl p-2 text-white font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-bold mb-1">Base Salary & Bonus (PKR):</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={newBaseSalary}
                  onChange={(e) => setNewBaseSalary(Number(e.target.value))}
                  placeholder="Base PKR"
                  className="w-1/2 bg-slate-900 border border-slate-700 rounded-xl p-2 text-white font-mono"
                  required
                />
                <input
                  type="number"
                  value={newBonus}
                  onChange={(e) => setNewBonus(Number(e.target.value))}
                  placeholder="Bonus PKR"
                  className="w-1/2 bg-slate-900 border border-slate-700 rounded-xl p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <i className="fa-solid fa-floppy-disk"></i>
                <span>Save Historical Slip Entry</span>
              </button>
            </div>
          </form>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-800/70 border border-slate-700/80 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Filtered Slips Count</span>
              <span className="text-2xl font-black text-white mt-1 block">{filteredRecords.length} Records</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Selected Range Ledger</span>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/80 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-indigo-400 uppercase block">Total Disbursed Net Payroll</span>
              <span className="text-2xl font-black text-indigo-300 mt-1 block">{formatPKR(totalNetDisbursed)}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Net Bank Direct Deposits</span>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/80 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-emerald-400 uppercase block">FBR Tax Withheld at Source</span>
              <span className="text-2xl font-black text-emerald-300 mt-1 block">{formatPKR(totalTaxWithheld)}</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Pakistan Tax Act 2026</span>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/80 p-4 rounded-2xl">
              <span className="text-[10px] font-bold text-amber-400 uppercase block">Manual HR Adjustments</span>
              <span className="text-2xl font-black text-amber-300 mt-1 block">{manualCount} Slips</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Override & Bonus Adjustments</span>
            </div>
          </div>

          {/* Date Range & Dropdown Filter Panel */}
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/80 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Date Range Pickers */}
            <div className="md:col-span-4 flex items-center space-x-2">
              <div className="w-1/2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Start Date:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-2 font-mono text-xs"
                />
              </div>
              <div className="w-1/2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">End Date:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-2 font-mono text-xs"
                />
              </div>
            </div>

            {/* Employee Filter */}
            <div className="md:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Filter Employee:</label>
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-2 font-bold text-xs"
              >
                <option value="ALL">All Employees ({employees.length})</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Pay Period Quick Filter */}
            <div className="md:col-span-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Pay Period Cycle:</label>
              <select
                value={selectedPayPeriod}
                onChange={(e) => setSelectedPayPeriod(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-2 font-bold text-xs"
              >
                <option value="ALL">All Pay Periods</option>
                <option value="July 2026">July 2026</option>
                <option value="June 2026">June 2026</option>
                <option value="May 2026">May 2026</option>
                <option value="April 2026">April 2026</option>
                <option value="March 2026">March 2026</option>
                <option value="February 2026">February 2026</option>
                <option value="January 2026">January 2026</option>
              </select>
            </div>

            {/* Adjustment Type & Export CSV */}
            <div className="md:col-span-2 flex items-end justify-end space-x-2">
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-xl shadow transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <i className="fa-solid fa-file-csv"></i>
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Salary History Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <i className="fa-solid fa-receipt text-indigo-400"></i>
                <span>Historical Salary Slip Ledger ({filteredRecords.length} Slips)</span>
              </h4>

              <div className="flex space-x-1 bg-slate-800 p-1 rounded-xl border border-slate-700 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedType('ALL')}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    selectedType === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All Types
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType('AUTOMATED')}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    selectedType === 'AUTOMATED' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Automated Runs
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType('MANUAL')}
                  className={`px-3 py-1 rounded-lg cursor-pointer ${
                    selectedType === 'MANUAL' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Manual Adjustments
                </button>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="bg-slate-800/40 border border-dashed border-slate-700 p-8 rounded-2xl text-center space-y-2">
                <i className="fa-solid fa-folder-open text-2xl text-slate-500"></i>
                <p className="text-xs text-slate-400">No salary history records found matching the specified date range and filters.</p>
              </div>
            ) : (
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/80 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-800 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-700">
                        <th className="py-3 px-4">Pay Period & Date</th>
                        <th className="py-3 px-4">Employee</th>
                        <th className="py-3 px-4 text-right">Base Salary</th>
                        <th className="py-3 px-4 text-right">Additions (OT/Bonus)</th>
                        <th className="py-3 px-4 text-right">FBR Tax Withheld</th>
                        <th className="py-3 px-4 text-right">Net Salary Disbursed</th>
                        <th className="py-3 px-4 text-center">Type</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/60 bg-slate-900/40">
                      {filteredRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-800/60 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-bold text-white block">{rec.payPeriod}</span>
                            <span className="font-mono text-[10px] text-slate-400">{rec.date}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-indigo-300 block">{rec.employeeName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{rec.employeeId}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-slate-300">
                            {formatPKR(rec.baseSalary)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-emerald-400 font-bold">
                            +{formatPKR(rec.overtimePkr + rec.bonusPkr + rec.holidayPayPkr)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-rose-400">
                            -{formatPKR(rec.taxDeduction)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-black text-indigo-300 text-sm">
                            {formatPKR(rec.netSalary)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                rec.isManualAdjustment
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                              }`}
                            >
                              {rec.isManualAdjustment ? 'Manual Adj' : 'Auto Run'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => onViewSlip(rec)}
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all shadow"
                            >
                              <i className="fa-solid fa-eye mr-1"></i> View Slip
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-800/90 border-t border-slate-700/80 flex justify-between items-center text-xs text-slate-400">
          <span className="flex items-center space-x-1.5">
            <i className="fa-solid fa-shield-halved text-emerald-400"></i>
            <span>All historical salary records backed up to FBR Tax Vault & Enterprise Redundancy System.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl cursor-pointer"
          >
            Close History
          </button>
        </div>
      </div>
    </div>
  );
};
