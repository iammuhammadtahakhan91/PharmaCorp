import React, { useState } from 'react';
import { Customer } from '../types';

interface ReceiptModalProps {
  isOpen: boolean;
  customers: Customer[];
  onClose: () => void;
  onSave: (receiptData: { client: string; amount: number; method: 'Bank Transfer' | 'Cheque' | 'Cash' | 'Online PKR'; refNo: string }) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  customers,
  onClose,
  onSave,
}) => {
  const [client, setClient] = useState(customers[0]?.name || '');
  const [amount, setAmount] = useState(100000);
  const [method, setMethod] = useState<'Bank Transfer' | 'Cheque' | 'Cash' | 'Online PKR'>('Bank Transfer');
  const [refNo, setRefNo] = useState(`FT${Math.floor(10000000 + Math.random() * 90000000)}`);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client) return;

    onSave({
      client,
      amount: Number(amount),
      method,
      refNo,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-receipt text-lg"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Log Customer Payment Receipt</h3>
              <p className="text-xs text-slate-500">Monitored by Billing AI Agent</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Select Pharmacy Client</label>
            <select
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} (Balance: ₨ {c.balance.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Receipt Amount (PKR)</label>
              <input
                type="number"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Bank Transfer">Bank Transfer (IBFT)</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="Cash">Cash Deposit</option>
                <option value="Online PKR">Online PKR Transfer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Ref / Cheque #</label>
            <input
              type="text"
              required
              value={refNo}
              onChange={(e) => setRefNo(e.target.value)}
              placeholder="e.g. FT26209182300 or CHQ-99012"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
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
              Log Payment Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
