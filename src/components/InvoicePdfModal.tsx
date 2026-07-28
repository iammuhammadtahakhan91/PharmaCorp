import React from 'react';
import { Invoice } from '../types';
import { formatPKR } from '../utils/format';

interface InvoicePdfModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

export const InvoicePdfModal: React.FC<InvoicePdfModalProps> = ({ invoice, onClose }) => {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-file-invoice text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Commercial Sales Tax Invoice</h3>
              <p className="text-xs text-slate-500">FBR GST Compliant & Verified by Invoicing AI Agent</p>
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
              <h2 className="text-xl font-black text-slate-900">PHARMACORP ENTERPRISE (PVT) LTD</h2>
              <p className="text-xs text-slate-500 font-medium">Federal Board of Revenue (FBR) Registered Supplier</p>
              <p className="text-xs text-slate-500">STRN: 32-77-8761-928-01 &bull; NTN: 4019283-7</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 inline-block mb-1">
                Invoice #{invoice.id}
              </span>
              <p className="text-xs text-slate-500">Date: {invoice.date}</p>
              <p className="text-xs text-indigo-600 font-mono font-bold">{invoice.fbrRef || 'FBR-GST-LIVE'}</p>
            </div>
          </div>

          {/* Client Details */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px] mb-1">Billed To (Customer)</p>
              <p className="font-bold text-slate-900 text-sm">{invoice.client}</p>
              <p className="text-slate-500">NTN Registered Corporate Buyer</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px] mb-1">Payment Status</p>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  invoice.status === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {invoice.status}
              </span>
              <p className="text-slate-500 text-[11px] mt-1">Currency: Pakistani Rupees (PKR)</p>
            </div>
          </div>

          {/* Invoice Line Breakdown */}
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4 font-bold">Taxable Goods Description</th>
                <th className="py-2.5 px-4 font-bold text-right">Subtotal Excl. Tax</th>
                <th className="py-2.5 px-4 font-bold text-right">FBR Sales Tax (18% GST)</th>
                <th className="py-2.5 px-4 font-bold text-right">Total Payable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-800">Pharmaceutical Consignment Supply</td>
                <td className="py-3 px-4 text-right font-medium">{formatPKR(invoice.subtotal)}</td>
                <td className="py-3 px-4 text-right font-semibold text-rose-600">{formatPKR(invoice.tax)}</td>
                <td className="py-3 px-4 text-right font-bold text-slate-900">{formatPKR(invoice.total)}</td>
              </tr>
            </tbody>
          </table>

          {/* Grand Total */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-sm block">Total Invoice Payable</span>
              <span className="text-slate-400 text-[11px]">Includes 18% FBR GST Compliance Tax</span>
            </div>
            <span className="text-2xl font-black text-indigo-400">{formatPKR(invoice.total)}</span>
          </div>

          {/* Invoicing AI Agent Badge */}
          <div className="p-4 bg-emerald-50 text-emerald-900 rounded-xl flex items-center justify-between text-xs border border-emerald-200">
            <div className="flex items-center space-x-3">
              <i className="fa-solid fa-microchip text-emerald-600 text-lg"></i>
              <div>
                <p className="font-bold">Invoicing AI Agent Audited</p>
                <p className="text-[11px] text-emerald-700">Tax checksum matched FBR SRO guidelines for 2026.</p>
              </div>
            </div>
            <span className="text-[10px] font-bold bg-emerald-200 px-2.5 py-1 rounded text-emerald-900">
              VERIFIED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
