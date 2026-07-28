import React from 'react';
import { Invoice } from '../types';
import { formatPKR } from '../utils/format';

interface BulkInvoicesPdfModalProps {
  invoices: Invoice[];
  onClose: () => void;
}

export const BulkInvoicesPdfModal: React.FC<BulkInvoicesPdfModalProps> = ({ invoices, onClose }) => {
  if (!invoices || invoices.length === 0) return null;

  const totalCombinedSubtotal = invoices.reduce((sum, inv) => sum + inv.subtotal, 0);
  const totalCombinedTax = invoices.reduce((sum, inv) => sum + inv.tax, 0);
  const totalCombinedGrand = invoices.reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden text-slate-800 my-8">
        {/* Modal Top Bar (Hidden during print) */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
              <i className="fa-solid fa-print text-xl"></i>
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Bulk Print FBR Commercial Tax Invoices ({invoices.length} Selected)
              </h3>
              <p className="text-xs text-slate-500">
                Combined Batch Print - Federal Board of Revenue (FBR) GST Compliant
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-indigo-600/20 flex items-center space-x-2 cursor-pointer transition-all"
            >
              <i className="fa-solid fa-print text-sm"></i>
              <span>Print All {invoices.length} Invoices</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer text-lg"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        {/* Printable Multi-Invoice Batch Document */}
        <div className="p-8 space-y-8 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-0">
          {/* Batch Summary Header */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
            <div>
              <span className="text-indigo-400 font-extrabold uppercase tracking-widest text-[10px]">
                Batch Print Summary Report
              </span>
              <h2 className="text-lg font-black text-white mt-1">
                PHARMACORP ENTERPRISE (PVT) LTD
              </h2>
              <p className="text-slate-400 text-[11px]">
                FBR Sales Tax STRN: 32-77-8761-928-01 &bull; NTN: 4019283-7
              </p>
            </div>

            <div className="text-right font-mono space-y-1">
              <p className="text-slate-300">Total Invoices: <strong className="text-white">{invoices.length}</strong></p>
              <p className="text-slate-300">Combined Subtotal: <strong className="text-white">{formatPKR(totalCombinedSubtotal)}</strong></p>
              <p className="text-rose-400">Total GST 18%: <strong>+{formatPKR(totalCombinedTax)}</strong></p>
              <p className="text-indigo-400 font-black text-base border-t border-slate-800 pt-1">
                Grand Total: {formatPKR(totalCombinedGrand)}
              </p>
            </div>
          </div>

          {/* Sequential List of Invoices */}
          <div className="space-y-10">
            {invoices.map((inv, idx) => (
              <div
                key={inv.id}
                className="bg-white p-6 rounded-2xl border-2 border-slate-200 shadow-sm space-y-5 print:break-inside-avoid print:border-slate-300"
              >
                {/* Individual Invoice Header */}
                <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 uppercase font-mono">
                      Invoice #{idx + 1} of {invoices.length}
                    </span>
                    <h3 className="text-lg font-black text-slate-900">Commercial Tax Invoice #{inv.id}</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      FBR Ref: <strong>{inv.fbrRef || 'FBR-GST-99201-PKR'}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase inline-block mb-1 ${
                        inv.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inv.status}
                    </span>
                    <p className="text-xs text-slate-500">Date: {inv.date}</p>
                  </div>
                </div>

                {/* Client Info Grid */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 uppercase font-bold text-[10px] block">Customer / Billed To:</span>
                    <span className="font-extrabold text-slate-900 text-sm block">{inv.client}</span>
                    <span className="text-slate-500 font-mono text-[11px]">STRN: {inv.strn || 'STRN-3429182-00'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 uppercase font-bold text-[10px] block">GST Rate Applied:</span>
                    <span className="font-bold text-indigo-700 text-xs block">{inv.taxRatePercent || 18}% Standard FBR GST</span>
                    <span className="text-slate-500 text-[11px]">Currency: PKR</span>
                  </div>
                </div>

                {/* Itemized Table */}
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                      <th className="py-2.5 px-4">Supply Description</th>
                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                      <th className="py-2.5 px-4 text-right">Sales Tax (GST)</th>
                      <th className="py-2.5 px-4 text-right">Net Payable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        Pharmaceutical Bulk Supplies & Consignments
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-600">{formatPKR(inv.subtotal)}</td>
                      <td className="py-3 px-4 text-right font-bold text-rose-600">+{formatPKR(inv.tax)}</td>
                      <td className="py-3 px-4 text-right font-black text-slate-900">{formatPKR(inv.total)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Footer seal */}
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-500">
                  <span className="flex items-center">
                    <i className="fa-solid fa-shield-halved text-emerald-600 mr-1.5"></i>
                    FBR Digital Tax Seal Verified & Authorised
                  </span>
                  <span className="font-mono">STRN-VERIFIED-2026</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
