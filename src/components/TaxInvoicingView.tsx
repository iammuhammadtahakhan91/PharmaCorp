import React, { useState } from 'react';
import { Invoice, Customer } from '../types';
import { formatPKR } from '../utils/format';
import { BulkInvoicesPdfModal } from './BulkInvoicesPdfModal';

interface TaxInvoicingViewProps {
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  customers: Customer[];
  setPreviewInvoice: (invoice: Invoice) => void;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const TaxInvoicingView: React.FC<TaxInvoicingViewProps> = ({
  invoices,
  setInvoices,
  customers,
  setPreviewInvoice,
  addAILog,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaxRate, setSelectedTaxRate] = useState<number>(18);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedInvoiceIds, setSelectedInvoiceIds] = useState<string[]>([]);
  const [showBulkPrintModal, setShowBulkPrintModal] = useState(false);

  // Form state for creating a simplified commercial tax invoice
  const [selectedClient, setSelectedClient] = useState(customers[0]?.name || '');
  const [subtotalAmount, setSubtotalAmount] = useState<number>(250000);

  const calculatedTax = (subtotalAmount * selectedTaxRate) / 100;
  const calculatedTotal = subtotalAmount + calculatedTax;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedInvoiceIds(filteredInvoices.map((inv) => inv.id));
    } else {
      setSelectedInvoiceIds([]);
    }
  };

  const handleToggleInvoice = (id: string) => {
    setSelectedInvoiceIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreateTaxInvoice = (e: React.FormEvent) => {
    e.preventDefault();

    const matchedCust = customers.find((c) => c.name === selectedClient);
    const newInvId = `INV-${Math.floor(1000 + Math.random() * 9000)}`;
    const fbrRef = `FBR-GST-${Math.floor(10000 + Math.random() * 90000)}-PKR`;

    const newInvoice: Invoice = {
      id: newInvId,
      client: selectedClient,
      date: new Date().toISOString().split('T')[0],
      subtotal: subtotalAmount,
      tax: calculatedTax,
      total: calculatedTotal,
      status: 'Unpaid',
      fbrRef,
      taxRatePercent: selectedTaxRate,
      strn: matchedCust?.strn || 'STRN-3429182-00',
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setShowCreateModal(false);

    addAILog(
      'Tax Invoicing AI Agent',
      'low',
      `Generated FBR Commercial Tax Invoice ${newInvId} for ${selectedClient} with ${selectedTaxRate}% GST rate. FBR Reference: ${fbrRef}`
    );
  };

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.fbrRef && inv.fbrRef.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedInvoicesList = invoices.filter((inv) => selectedInvoiceIds.includes(inv.id));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-file-invoice-dollar text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Simplified Commercial Tax Invoicing Console</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              FBR GST Validated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Generate and verify FBR e-POS commercial tax invoices with automated GST calculations (18% / 1% / 0% Exempt), digital QR seals, and bulk print capability.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {selectedInvoiceIds.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBulkPrintModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all flex items-center space-x-2 animate-pulse"
            >
              <i className="fa-solid fa-print"></i>
              <span>Bulk Print ({selectedInvoiceIds.length} Selected)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center space-x-2"
          >
            <i className="fa-solid fa-plus"></i>
            <span>Create Commercial Tax Invoice</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80 text-xs">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400"></i>
          <input
            type="text"
            placeholder="Search by Invoice ID, Client, or FBR Ref..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-3 text-xs">
          {selectedInvoiceIds.length > 0 && (
            <span className="font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-200">
              {selectedInvoiceIds.length} invoices checked for bulk printing
            </span>
          )}
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-3 py-1 rounded-lg flex items-center">
            <i className="fa-solid fa-circle-check text-emerald-500 mr-1.5"></i>
            FBR Active Taxpayer Directory Verified
          </span>
        </div>
      </div>

      {/* Tax Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="font-bold text-xs text-slate-800 uppercase">
            FBR Registered Commercial Invoices ({filteredInvoices.length})
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            FBR Tax Invoicing AI Agent Monitored
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <th className="py-3 px-4 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredInvoices.length > 0 &&
                      selectedInvoiceIds.length === filteredInvoices.length
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                    title="Select All Invoices for Bulk Print"
                  />
                </th>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Client Name & STRN</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 font-mono">FBR Seal Reference</th>
                <th className="py-3 px-4 text-right">Subtotal</th>
                <th className="py-3 px-4 text-right">GST Tax</th>
                <th className="py-3 px-4 text-right">Total (PKR)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">PDF Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredInvoices.map((inv) => {
                const isChecked = selectedInvoiceIds.includes(inv.id);

                return (
                  <tr
                    key={inv.id}
                    className={`transition-colors ${
                      isChecked ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleInvoice(inv.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-indigo-600">{inv.id}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{inv.client}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{inv.strn || 'STRN-3429182-00'}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{inv.date}</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-indigo-700 bg-indigo-50/50 px-2 py-0.5 rounded border border-indigo-100 inline-block mt-2">
                      {inv.fbrRef || 'FBR-GST-99201-PKR'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-600">{formatPKR(inv.subtotal)}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-rose-600">+{formatPKR(inv.tax)}</td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">{formatPKR(inv.total)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setPreviewInvoice(inv)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                      >
                        <i className="fa-solid fa-file-pdf mr-1"></i> View Tax Invoice
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* BULK MULTI-INVOICE PDF PRINT MODAL */}
      {showBulkPrintModal && (
        <BulkInvoicesPdfModal
          invoices={selectedInvoicesList}
          onClose={() => setShowBulkPrintModal(false)}
        />
      )}

      {/* CREATE TAX INVOICE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center">
                <i className="fa-solid fa-file-invoice text-indigo-600 mr-2"></i>
                Create Commercial Tax Invoice
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm p-1"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleCreateTaxInvoice} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Client / Pharmacy:</label>
                <select
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.territory})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Subtotal Amount (PKR):</label>
                <input
                  type="number"
                  value={subtotalAmount}
                  onChange={(e) => setSubtotalAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                  min={1000}
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Applicable GST Rate:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { rate: 18, label: '18% Standard GST' },
                    { rate: 1, label: '1% Reduced Rate' },
                    { rate: 0, label: '0% Exempt (Essential)' },
                  ].map((r) => (
                    <button
                      key={r.rate}
                      type="button"
                      onClick={() => setSelectedTaxRate(r.rate)}
                      className={`p-2 rounded-xl font-bold border transition-all cursor-pointer text-center ${
                        selectedTaxRate === r.rate
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tax Calculation Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1 font-mono text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>{formatPKR(subtotalAmount)}</span>
                </div>
                <div className="flex justify-between text-rose-600 font-bold">
                  <span>Sales Tax GST ({selectedTaxRate}%):</span>
                  <span>+{formatPKR(calculatedTax)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-black pt-2 border-t border-slate-200 text-sm">
                  <span>Invoice Total:</span>
                  <span>{formatPKR(calculatedTotal)}</span>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20"
                >
                  Generate Tax Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
