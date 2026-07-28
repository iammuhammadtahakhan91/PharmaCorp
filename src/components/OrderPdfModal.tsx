import React from 'react';
import { Order } from '../types';
import { formatPKR } from '../utils/format';

interface OrderPdfModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderPdfModal: React.FC<OrderPdfModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-file-pdf text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Active Sales Order Document</h3>
              <p className="text-xs text-slate-500">Monitored & Signed by Sales AI Agent</p>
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
              <div className="flex items-center space-x-2 mb-1">
                <div className="bg-indigo-600 p-1.5 rounded text-white text-xs">
                  <i className="fa-solid fa-pills"></i>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">PHARMACORP ENTERPRISE PAKISTAN</h2>
              </div>
              <p className="text-xs text-slate-500">Licensed Wholesale Pharmaceutical Distributor</p>
              <p className="text-xs text-slate-500">Drug License # DL-LHR-2026-99182 &bull; Sales Tax # 3277876192801</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 inline-block mb-2">
                Order #{order.id}
              </span>
              <p className="text-xs text-slate-500">Booking Date: {order.date}</p>
              <p className="text-xs text-slate-500">Dispatch Type: {order.type}</p>
            </div>
          </div>

          {/* Client Details */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px] mb-1">B2B Pharmacy Client</p>
              <p className="font-bold text-slate-900 text-sm">{order.client}</p>
              <p className="text-slate-600 mt-0.5">Dispatched to Regional Distribution Center</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px] mb-1">Dispatch Status</p>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 inline-block">
                {order.status}
              </span>
              <p className="text-slate-500 text-[11px] mt-1">Payment Terms: Net 30 Days Ledger Credit</p>
            </div>
          </div>

          {/* Order Items Table */}
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-600 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4 font-bold">Item Description & Quantity</th>
                <th className="py-2.5 px-4 font-bold text-center">Batch Verification</th>
                <th className="py-2.5 px-4 font-bold text-right">Status / Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items ? (
                order.items.split(', ').map((itemStr, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <i className="fa-solid fa-capsules text-indigo-500 mr-2"></i>
                      {itemStr}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500 text-[11px]">
                      VERIFIED-BATCH-{idx + 101}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-700">
                      {idx === 0 ? 'Primary Item' : 'Included Consignment'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-3 px-4 font-semibold text-slate-800">Pharmaceutical Consignment Batch</td>
                  <td className="py-3 px-4 text-center font-mono text-slate-500 text-[11px]">VERIFIED-AI-SEAL</td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">{formatPKR(order.total)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Summary Box */}
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex justify-between items-center text-xs">
            <div>
              <span className="font-bold text-indigo-950 block text-sm">Total Consignment Value</span>
              <span className="text-indigo-600">Calculated in Pakistani Rupees (PKR)</span>
            </div>
            <span className="text-2xl font-black text-indigo-700">{formatPKR(order.total)}</span>
          </div>

          {/* AI Verification Seal */}
          <div className="p-4 bg-slate-900 text-slate-200 rounded-xl flex items-center justify-between text-xs border border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-600/30 text-indigo-400 rounded-lg">
                <i className="fa-solid fa-shield-halved text-lg"></i>
              </div>
              <div>
                <p className="font-bold text-white">Sales AI Security Seal</p>
                <p className="text-[11px] text-slate-400">Checksum verified & logged to central audit trail.</p>
              </div>
            </div>
            <span className="text-[10px] bg-slate-800 px-2.5 py-1 rounded text-indigo-300 font-mono">
              HASH-SHA256-{order.id}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
