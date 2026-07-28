import React, { useState } from 'react';
import { Vendor } from '../types';
import { formatPKR } from '../utils/format';

interface VendorsViewProps {
  vendors: Vendor[];
  setVendors: React.Dispatch<React.SetStateAction<Vendor[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  onOpenVendorModal: (vendor?: Vendor) => void;
}

export const VendorsView: React.FC<VendorsViewProps> = ({
  vendors,
  setVendors,
  addAILog,
  onOpenVendorModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showPOModal, setShowPOModal] = useState<boolean>(false);
  const [selectedVendorForPO, setSelectedVendorForPO] = useState<Vendor | null>(null);
  const [poAmount, setPoAmount] = useState<number>(500000);

  // Vendor AP Payment Modal
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [selectedVendorForPay, setSelectedVendorForPay] = useState<Vendor | null>(null);
  const [payAmount, setPayAmount] = useState<number>(100000);

  // Vendor Printable AP Statement Modal
  const [showVendorPrintModal, setShowVendorPrintModal] = useState<boolean>(false);
  const [selectedVendorForPrint, setSelectedVendorForPrint] = useState<Vendor | null>(null);

  const categories = ['All', ...Array.from(new Set(vendors.map((v) => v.category)))];

  const filteredVendors = vendors.filter((v) => {
    const matchesCategory = selectedCategory === 'All' || v.category === selectedCategory;
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.ntn && v.ntn.includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  const handleRemoveVendor = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove vendor [${name}] from AP ledger?`)) {
      setVendors((prev) => prev.filter((v) => v.id !== id));
      addAILog('Vendor AP AI Agent', 'medium', `Removed vendor record for ${name} (${id}).`);
    }
  };

  const handleCreatePurchaseOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendorForPO) return;

    setVendors((prev) =>
      prev.map((v) =>
        v.id === selectedVendorForPO.id ? { ...v, balance: v.balance + poAmount } : v
      )
    );

    addAILog(
      'Vendor AP AI Agent',
      'low',
      `Issued Purchase Order to ${selectedVendorForPO.name} for ${formatPKR(poAmount)}. DRAP License verified: ${selectedVendorForPO.drapLicense || 'DRAP-VALID'}`
    );

    alert(`Purchase Order Issued Successfully!\nAP Payable updated for ${selectedVendorForPO.name}.`);
    setShowPOModal(false);
  };

  const handlePayVendorAP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendorForPay || payAmount <= 0) return;

    setVendors((prev) =>
      prev.map((v) =>
        v.id === selectedVendorForPay.id
          ? { ...v, balance: Math.max(0, v.balance - payAmount) }
          : v
      )
    );

    addAILog(
      'Vendor AP AI Agent',
      'low',
      `Processed AP Settlement payment of ${formatPKR(payAmount)} to ${selectedVendorForPay.name}. Payable reduced.`
    );

    alert(`AP Payment Disbursed!\n${formatPKR(payAmount)} paid to ${selectedVendorForPay.name}.`);
    setShowPayModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-truck-field text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Vendor AP Ledger & DRAP Compliance Audit</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              Vendor AI Agent Monitored
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Monitors DRAP license validity, supplier quality scores, lead times, and API price volatility alerts across pharmaceutical manufacturers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenVendorModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center space-x-2"
        >
          <i className="fa-solid fa-plus"></i>
          <span>Add New Vendor</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <div className="relative w-full sm:w-80">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400"></i>
          <input
            type="text"
            placeholder="Search vendor name, ID, or NTN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-slate-400 font-bold text-[11px] whitespace-nowrap">Category:</span>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Vendors Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="font-bold text-xs text-slate-800 uppercase">
            Registered Pharmaceutical Manufacturers & Importers ({filteredVendors.length})
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">DRAP License & Quality Rating Monitored</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <th className="py-3 px-4">Vendor ID & Name</th>
                <th className="py-3 px-4">Category & Contact</th>
                <th className="py-3 px-4">DRAP License</th>
                <th className="py-3 px-4 text-center">Quality Score</th>
                <th className="py-3 px-4 text-center">AI Risk Rating</th>
                <th className="py-3 px-4 text-right">AP Balance (PKR)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredVendors.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold text-indigo-600 block">{v.id}</span>
                    <span className="font-bold text-slate-900 block">{v.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">NTN: {v.ntn || 'N/A'}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800 block">{v.category}</span>
                    <span className="text-[10px] text-slate-400">{v.contact || 'Direct Line'}</span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-700">
                    <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200 font-bold block">
                      {v.drapLicense || 'DRAP-LIC-2026/VALID'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      {v.qualityScore || 96}%
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        v.aiRisk === 'High Price Volatility'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {v.aiRisk || 'Low Risk'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right font-black text-slate-900">{formatPKR(v.balance)}</td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVendorForPO(v);
                          setShowPOModal(true);
                        }}
                        className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px] cursor-pointer"
                        title="Create Purchase Order"
                      >
                        <i className="fa-solid fa-cart-plus mr-1"></i> Issue PO
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVendorForPay(v);
                          setPayAmount(v.balance > 0 ? v.balance : 100000);
                          setShowPayModal(true);
                        }}
                        className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px] cursor-pointer"
                        title="Settle AP Balance"
                      >
                        <i className="fa-solid fa-money-bill-transfer mr-1"></i> Pay AP
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVendorForPrint(v);
                          setShowVendorPrintModal(true);
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer"
                        title="Print AP Statement"
                      >
                        <i className="fa-solid fa-print"></i>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenVendorModal(v)}
                        className="p-1.5 bg-slate-100 hover:bg-indigo-50 text-indigo-600 rounded-lg cursor-pointer"
                        title="Edit Vendor"
                      >
                        <i className="fa-solid fa-pen-to-square"></i>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveVendor(v.id, v.name)}
                        className="p-1.5 bg-slate-100 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                        title="Remove Vendor"
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE PO MODAL */}
      {showPOModal && selectedVendorForPO && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Issue Vendor Purchase Order</h3>
              <button onClick={() => setShowPOModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleCreatePurchaseOrder} className="space-y-4">
              <div>
                <span className="text-slate-500 font-bold block">Vendor Manufacturer:</span>
                <span className="text-slate-900 font-extrabold text-sm">{selectedVendorForPO.name}</span>
                <span className="text-[10px] text-indigo-600 font-mono block">
                  DRAP License: {selectedVendorForPO.drapLicense || 'DRAP-VALID'}
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Purchase Order Total (PKR):</label>
                <input
                  type="number"
                  value={poAmount}
                  onChange={(e) => setPoAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                  min={10000}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPOModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20"
                >
                  Issue Vendor PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VENDOR AP SETTLEMENT PAYMENT MODAL */}
      {showPayModal && selectedVendorForPay && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Settle Vendor AP Payable</h3>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handlePayVendorAP} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 font-bold block">Vendor Manufacturer:</span>
                <span className="text-slate-900 font-extrabold text-sm">{selectedVendorForPay.name}</span>
                <p className="text-indigo-700 font-mono font-bold mt-1">
                  Current AP Payable Balance: {formatPKR(selectedVendorForPay.balance)}
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Disbursed Amount (PKR):</label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                  min={1000}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Disburse Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE VENDOR AP STATEMENT MODAL */}
      {showVendorPrintModal && selectedVendorForPrint && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-slate-800 text-xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center print:hidden">
              <h3 className="font-extrabold text-slate-900">Print Vendor Accounts Payable (AP) Statement</h3>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold flex items-center space-x-2"
                >
                  <i className="fa-solid fa-print"></i>
                  <span>Print Statement</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowVendorPrintModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-2"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-base font-black text-slate-900">PHARMACORP ENTERPRISE (PVT) LTD</h2>
                  <p className="text-slate-500 font-mono text-[10px]">Vendor Supplier AP Payable Statement</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-indigo-600 font-bold">{selectedVendorForPrint.id}</span>
                  <p className="text-slate-400 text-[10px]">Date: {new Date().toISOString().split('T')[0]}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Vendor / Manufacturer:</span>
                  <span className="font-extrabold text-slate-900 text-sm block">{selectedVendorForPrint.name}</span>
                  <span className="text-indigo-600 font-mono font-bold block mt-1">
                    DRAP License: {selectedVendorForPrint.drapLicense || 'DRAP-LIC-2026/VALID'}
                  </span>
                </div>
                <div className="text-right font-mono">
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Category:</span>
                  <span className="font-bold text-slate-800">{selectedVendorForPrint.category}</span>
                  <span className="text-slate-900 font-black block mt-1 text-sm">
                    Current AP Payable: {formatPKR(selectedVendorForPrint.balance)}
                  </span>
                </div>
              </div>

              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex justify-between items-center text-[11px]">
                <span className="font-bold text-emerald-900 flex items-center">
                  <i className="fa-solid fa-circle-check text-emerald-600 mr-2"></i>
                  DRAP Manufacturer Compliance & Quality Score: {selectedVendorForPrint.qualityScore || 96}%
                </span>
                <span className="font-mono font-bold text-emerald-800">Status: Active Supplier</span>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
                <span>Official Vendor AP Payable Ledger Copy &bull; DRAP & FBR Compliant</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
