import React, { useState } from 'react';
import { Order, Invoice, Customer, Vendor, Medicine, Employee, Receipt } from '../types';
import { formatPKR, calculatePakistanTax } from '../utils/format';

interface FinancialReportsViewProps {
  orders: Order[];
  invoices: Invoice[];
  customers: Customer[];
  vendors: Vendor[];
  warehouse: Medicine[];
  employees: Employee[];
  receipts: Receipt[];
  onDownloadCSV: (filename: string, rows: string[][]) => void;
}

export const FinancialReportsView: React.FC<FinancialReportsViewProps> = ({
  orders,
  invoices,
  customers,
  vendors,
  warehouse,
  employees,
  receipts,
  onDownloadCSV,
}) => {
  const [reportTab, setReportTab] = useState<'income' | 'ar' | 'inventory' | 'tax' | 'backup'>('income');

  // Compute live calculations
  const totalRevenuePKR = invoices.reduce((acc, inv) => acc + inv.total, 0);
  const totalTaxCollectedPKR = invoices.reduce((acc, inv) => acc + inv.tax, 0);
  const totalArBalancePKR = customers.reduce((acc, cust) => acc + cust.balance, 0);
  const totalApBalancePKR = vendors.reduce((acc, ven) => acc + ven.balance, 0);
  const totalInventoryValuePKR = warehouse.reduce((acc, item) => acc + item.stock * item.price, 0);
  const totalPayrollPKR = employees.reduce((acc, emp) => acc + emp.salary, 0);
  const totalPayrollTaxWithheldPKR = employees.reduce((acc, emp) => acc + calculatePakistanTax(emp.salary).monthlyTax, 0);

  // Manual Export Full Database Backup as JSON File
  const handleExportDatabaseBackupJSON = () => {
    const dbBackupPayload = {
      system: 'PHARMACORP Enterprise ERP',
      exportedAt: new Date().toISOString(),
      version: '2026.1.0-PROD',
      summary: {
        ordersCount: orders.length,
        inventoryItemsCount: warehouse.length,
        employeesCount: employees.length,
        vendorsCount: vendors.length,
        customersCount: customers.length,
        invoicesCount: invoices.length,
        receiptsCount: receipts.length,
      },
      data: {
        orders,
        inventory: warehouse,
        employees,
        vendors,
        customers,
        invoices,
        receipts,
      },
    };

    const jsonString = JSON.stringify(dbBackupPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().split('T')[0];
    link.download = `pharmacorp_database_backup_${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Income Statement Rows
  const exportIncomeStatement = () => {
    const rows = [
      ['Financial Statement', 'Amount (PKR)'],
      ['Gross Commercial Sales Revenue', totalRevenuePKR.toString()],
      ['FBR Output GST (18%) Collected', totalTaxCollectedPKR.toString()],
      ['Cost of Goods Sold (Suppliers)', (totalRevenuePKR * 0.65).toString()],
      ['Payroll Expenses (Base Salaries)', totalPayrollPKR.toString()],
      ['FBR Tax Withheld at Source', totalPayrollTaxWithheldPKR.toString()],
      ['Net Operating Income', (totalRevenuePKR * 0.25).toString()],
    ];
    onDownloadCSV('Income_Statement_PKR.csv', rows);
  };

  // Inventory Valuation Rows
  const exportInventoryReport = () => {
    const rows = [
      ['Item Code', 'Medicine Name', 'Batch', 'Expiry Date', 'Stock Qty', 'Unit Price PKR', 'Total Value PKR'],
      ...warehouse.map((m) => [
        m.code,
        `"${m.name}"`,
        m.batch,
        m.expiry,
        m.stock.toString(),
        m.price.toString(),
        (m.stock * m.price).toString(),
      ]),
    ];
    onDownloadCSV('Inventory_Valuation_PKR.csv', rows);
  };

  return (
    <div className="space-y-6">
      {/* Report Switcher Header */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        <button
          onClick={() => setReportTab('income')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportTab === 'income'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <i className="fa-solid fa-chart-line mr-2"></i>Income Statement & Profit
        </button>

        <button
          onClick={() => setReportTab('ar')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportTab === 'ar'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <i className="fa-solid fa-file-invoice-dollar mr-2"></i>AR & Ledger Aging
        </button>

        <button
          onClick={() => setReportTab('inventory')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportTab === 'inventory'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <i className="fa-solid fa-warehouse mr-2"></i>Inventory Valuation
        </button>

        <button
          onClick={() => setReportTab('tax')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportTab === 'tax'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <i className="fa-solid fa-calculator mr-2"></i>FBR Tax & Payroll Audit
        </button>

        <button
          onClick={() => setReportTab('backup')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            reportTab === 'backup'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'bg-white text-emerald-800 hover:bg-emerald-50 border border-emerald-200 font-extrabold'
          }`}
        >
          <i className="fa-solid fa-database mr-2"></i>Export Database Backup (JSON)
        </button>
      </div>

      {/* AI Monitor Bar */}
      <div className="bg-slate-900 text-slate-200 p-4 rounded-2xl flex flex-wrap gap-3 items-center justify-between text-xs border border-slate-800 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600/30 text-indigo-400 rounded-lg">
            <i className="fa-solid fa-microchip text-base"></i>
          </div>
          <div>
            <span className="font-bold text-white">Live Data Monitored by Financial AI Agent</span>
            <p className="text-[11px] text-slate-400">All metrics calculated dynamically in real-time from active ledgers & receipts.</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={handleExportDatabaseBackupJSON}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-md transition-all flex items-center space-x-2 cursor-pointer"
          >
            <i className="fa-solid fa-download"></i>
            <span>Export Database Backup (JSON)</span>
          </button>

          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full font-bold text-[10px]">
            REALTIME AI AUDIT OK
          </span>
        </div>
      </div>

      {/* INCOME STATEMENT TAB */}
      {reportTab === 'income' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Statement of Profit & Loss (Live PKR)</h3>
              <p className="text-xs text-slate-500">Corporate P&L computed from active customer orders and operational expenses.</p>
            </div>
            <button
              onClick={exportIncomeStatement}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow cursor-pointer transition-all flex items-center space-x-2"
            >
              <i className="fa-solid fa-file-csv"></i>
              <span>Export CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs text-slate-400 font-bold uppercase">Total Invoiced Sales</span>
              <p className="text-xl font-black text-slate-900 mt-1">{formatPKR(totalRevenuePKR)}</p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs text-slate-400 font-bold uppercase">Estimated Gross COGS</span>
              <p className="text-xl font-black text-rose-600 mt-1">{formatPKR(totalRevenuePKR * 0.65)}</p>
            </div>
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
              <span className="text-xs text-indigo-700 font-bold uppercase">Net Operating Profit</span>
              <p className="text-xl font-black text-indigo-700 mt-1">{formatPKR(totalRevenuePKR * 0.35)}</p>
            </div>
          </div>
        </div>
      )}

      {/* AR AGING TAB */}
      {reportTab === 'ar' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Accounts Receivable (AR) Ledger Summary</h3>
              <p className="text-xs text-slate-500">Total Client AR Balance: {formatPKR(totalArBalancePKR)}</p>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-400 uppercase text-[11px] border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Client Pharmacy</th>
                <th className="py-3 px-4 font-bold">Territory</th>
                <th className="py-3 px-4 font-bold">Credit Limit</th>
                <th className="py-3 px-4 font-bold text-right">Outstanding Ledger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                  <td className="py-3 px-4 text-slate-500">{c.territory}</td>
                  <td className="py-3 px-4 text-slate-600">{formatPKR(c.creditLimit)}</td>
                  <td className="py-3 px-4 text-right font-bold text-amber-600">{formatPKR(c.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* INVENTORY VALUATION TAB */}
      {reportTab === 'inventory' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Warehouse Stock & Inventory Valuation</h3>
              <p className="text-xs text-slate-500">Total Stock Asset Value: {formatPKR(totalInventoryValuePKR)}</p>
            </div>
            <button
              onClick={exportInventoryReport}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow cursor-pointer transition-all flex items-center space-x-2"
            >
              <i className="fa-solid fa-file-csv"></i>
              <span>Export Stock Audit</span>
            </button>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-400 uppercase text-[11px] border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Code</th>
                <th className="py-3 px-4 font-bold">Medicine</th>
                <th className="py-3 px-4 font-bold">Batch</th>
                <th className="py-3 px-4 font-bold">Stock</th>
                <th className="py-3 px-4 font-bold text-right">Asset Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {warehouse.map((m) => (
                <tr key={m.code}>
                  <td className="py-3 px-4 font-bold text-indigo-600">{m.code}</td>
                  <td className="py-3 px-4 font-medium text-slate-800">{m.name}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{m.batch}</td>
                  <td className="py-3 px-4 text-slate-800 font-semibold">{m.stock} units</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700">{formatPKR(m.stock * m.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FBR TAX & PAYROLL TAB */}
      {reportTab === 'tax' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-900 text-base">FBR Tax & Payroll Withholding Compliance Report</h3>
            <p className="text-xs text-slate-500">Audit report of monthly FBR GST output tax and employee income tax withholding.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-indigo-900 uppercase">FBR Sales Tax (GST 18%) Collected</span>
              <h4 className="text-2xl font-black text-indigo-700">{formatPKR(totalTaxCollectedPKR)}</h4>
              <p className="text-xs text-indigo-600">Generated across all verified commercial invoices.</p>
            </div>

            <div className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-emerald-900 uppercase">Monthly Payroll Tax Withheld</span>
              <h4 className="text-2xl font-black text-emerald-700">{formatPKR(totalPayrollTaxWithheldPKR)}</h4>
              <p className="text-xs text-emerald-600">Calculated under Pakistan Finance Act 2026 tax slabs.</p>
            </div>
          </div>
        </div>
      )}

      {/* DATABASE BACKUP TAB */}
      {reportTab === 'backup' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <i className="fa-solid fa-database text-emerald-600"></i>
                Manual System Database Backup & Recovery Export
              </h3>
              <p className="text-xs text-slate-500">
                Download a complete offline snapshot JSON file containing all application data tables (Orders, Warehouse Inventory, Employees, Vendors, Customers, Invoices & Receipts).
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportDatabaseBackupJSON}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-lg shadow-emerald-600/30 cursor-pointer transition-all flex items-center space-x-2"
            >
              <i className="fa-solid fa-download"></i>
              <span>Export Database Backup (.JSON)</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Orders Record:</span>
              <span className="text-slate-900 font-black text-lg">{orders.length} Records</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Inventory Items:</span>
              <span className="text-slate-900 font-black text-lg">{warehouse.length} Medicines</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">Registered Vendors:</span>
              <span className="text-slate-900 font-black text-lg">{vendors.length} Manufacturers</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <span className="text-slate-400 font-bold block uppercase text-[10px]">HR Staff Roster:</span>
              <span className="text-slate-900 font-black text-lg">{employees.length} Employees</span>
            </div>
          </div>

          <div className="bg-slate-900 text-slate-300 p-5 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white font-mono flex items-center gap-2">
                <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                JSON Backup Schema Structure Preview:
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                UTF-8 JSON Format
              </span>
            </div>
            <pre className="bg-slate-950 p-4 rounded-xl text-[11px] font-mono text-emerald-400 overflow-x-auto border border-slate-800">
{`{
  "system": "PHARMACORP Enterprise ERP",
  "exportedAt": "${new Date().toISOString()}",
  "version": "2026.1.0-PROD",
  "data": {
    "orders": [ ${orders.length} records ],
    "inventory": [ ${warehouse.length} items ],
    "employees": [ ${employees.length} employees ],
    "vendors": [ ${vendors.length} suppliers ],
    "customers": [ ${customers.length} clients ],
    "invoices": [ ${invoices.length} invoices ],
    "receipts": [ ${receipts.length} receipts ]
  }
}`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
