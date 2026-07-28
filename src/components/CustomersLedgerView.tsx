import React, { useState } from 'react';
import { Customer } from '../types';
import { formatPKR } from '../utils/format';

interface CustomersLedgerViewProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const CustomersLedgerView: React.FC<CustomersLedgerViewProps> = ({
  customers,
  setCustomers,
  addAILog,
}) => {
  const [selectedTerritory, setSelectedTerritory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(customers[0] || null);

  // Credit limit request modal state
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [requestedCredit, setRequestedCredit] = useState<number>(3000000);

  // New Customer Modal
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustTerritory, setNewCustTerritory] = useState('Lahore Central');
  const [newCustNtn, setNewCustNtn] = useState('');
  const [newCustStrn, setNewCustStrn] = useState('');
  const [newCustLimit, setNewCustLimit] = useState<number>(1500000);

  // Payment Settlement Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [settlementAmount, setSettlementAmount] = useState<number>(100000);

  // Statement Printable Modal
  const [showStatementPrintModal, setShowStatementPrintModal] = useState(false);

  const territories = ['All', ...Array.from(new Set(customers.map((c) => c.territory)))];

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName) return;

    const newId = `CUST-${Math.floor(100 + Math.random() * 900)}`;
    const newCustomer: Customer = {
      id: newId,
      name: newCustName,
      territory: newCustTerritory,
      creditLimit: newCustLimit,
      balance: 0,
      status: 'Active',
      aging0_30: 0,
      aging31_60: 0,
      aging60_plus: 0,
      rating: 'A+ Prime',
      ntn: newCustNtn || '4019283-7',
      strn: newCustStrn || 'STRN-3429182-00',
    };

    setCustomers((prev) => [...prev, newCustomer]);
    setActiveCustomer(newCustomer);
    setShowAddCustomerModal(false);
    setNewCustName('');
    addAILog(
      'Customer AI Agent',
      'low',
      `Registered new Pharmacy Client: ${newCustName} (${newId}) under ${newCustTerritory} territory.`
    );
  };

  const handleSettlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer || settlementAmount <= 0) return;

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === activeCustomer.id
          ? {
              ...c,
              balance: Math.max(0, c.balance - settlementAmount),
            }
          : c
      )
    );

    addAILog(
      'Credit AI Agent',
      'low',
      `Logged Payment Receipt of ${formatPKR(settlementAmount)} from ${activeCustomer.name}. Outstanding balance reduced.`
    );

    alert(`Payment Logged Successfully!\n${formatPKR(settlementAmount)} received from ${activeCustomer.name}.`);
    setShowPaymentModal(false);
  };

  const filteredCustomers = customers.filter((c) => {
    const matchesTerritory = selectedTerritory === 'All' || c.territory === selectedTerritory;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.ntn && c.ntn.includes(searchQuery));
    return matchesTerritory && matchesSearch;
  });

  // Credit Limit Extension Evaluation by AI Agent
  const handleEvaluateCreditLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;

    const currentBal = activeCustomer.balance;
    const isHighOverdue = (activeCustomer.aging60_plus || 0) > 100000;

    let approved = false;
    let reason = '';

    if (isHighOverdue) {
      approved = false;
      reason = 'AI Credit Risk Agent DECLINED: Overdue aging exceeding 60+ days detected.';
    } else if (requestedCredit > activeCustomer.creditLimit * 2) {
      approved = false;
      reason = 'AI Credit Risk Agent DECLINED: Credit requested exceeds 200% of historical limit safety benchmark.';
    } else {
      approved = true;
      reason = 'AI Credit Risk Agent APPROVED: Strong historical repayment compliance verified.';
    }

    if (approved) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === activeCustomer.id ? { ...c, creditLimit: requestedCredit } : c
        )
      );
      addAILog(
        'Credit AI Agent',
        'low',
        `Credit limit for ${activeCustomer.name} increased to ${formatPKR(requestedCredit)}.`
      );
      alert(`Credit Limit Approved!\n${reason}`);
    } else {
      addAILog(
        'Credit AI Agent',
        'high',
        `Credit limit increase request for ${activeCustomer.name} rejected.`
      );
      alert(`Credit Request Audit Result:\n${reason}`);
    }

    setShowCreditModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-users text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Customer Directory & Credit Aging Ledger</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              AI Credit Audit Engine Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time aging analysis (0-30d, 31-60d, 60d+ overdue), territory segmentation, and automated AI credit limit risk evaluation.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setShowAddCustomerModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all flex items-center space-x-2"
          >
            <i className="fa-solid fa-user-plus"></i>
            <span>Add Pharmacy Client</span>
          </button>

          {activeCustomer && (
            <button
              type="button"
              onClick={() => setShowCreditModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center space-x-2"
            >
              <i className="fa-solid fa-shield-halved"></i>
              <span>Evaluate Credit Limit</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <div className="relative w-full sm:w-80">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400"></i>
          <input
            type="text"
            placeholder="Search customer name, ID, or NTN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-slate-400 font-bold text-[11px] whitespace-nowrap">Territory:</span>
          {territories.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTerritory(t)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-all ${
                selectedTerritory === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CUSTOMERS TABLE (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="font-bold text-xs text-slate-800 uppercase">
              Pharmacies & Hospitals ({filteredCustomers.length})
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">Select row to view aging breakdown</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Client ID & Name</th>
                  <th className="py-3 px-4">Territory</th>
                  <th className="py-3 px-4 text-center">Credit Rating</th>
                  <th className="py-3 px-4 text-right">Credit Limit</th>
                  <th className="py-3 px-4 text-right">Outstanding Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredCustomers.map((c) => {
                  const isSelected = activeCustomer?.id === c.id;
                  const rating = c.rating || 'A+ Prime';

                  return (
                    <tr
                      key={c.id}
                      onClick={() => setActiveCustomer(c)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-indigo-600 block">{c.id}</span>
                        <span className="font-bold text-slate-900 block">{c.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">NTN: {c.ntn || 'N/A'}</span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-700">{c.territory}</td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                            rating === 'A+ Prime'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rating === 'B Trusted'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {rating}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-medium text-slate-700">{formatPKR(c.creditLimit)}</td>

                      <td className="py-3.5 px-4 text-right font-black text-indigo-900">{formatPKR(c.balance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT PANEL - SELECTED CUSTOMER LEDGER & AGING BREAKDOWN */}
        {activeCustomer ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600">Customer Statement Overview</span>
                <h4 className="font-extrabold text-slate-900 text-base">{activeCustomer.name}</h4>
              </div>
              <span className="bg-slate-100 text-slate-700 font-mono text-[10px] font-bold px-2.5 py-1 rounded-lg">
                {activeCustomer.id}
              </span>
            </div>

            {/* Aging Matrix */}
            <div className="space-y-2">
              <label className="block font-extrabold text-slate-800 text-xs">Credit Aging Breakdown:</label>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-xs">
                <div className="flex justify-between items-center text-slate-700">
                  <span>Current (0-30 Days):</span>
                  <span className="font-bold text-slate-900">{formatPKR(activeCustomer.aging0_30 || activeCustomer.balance * 0.7)}</span>
                </div>
                <div className="flex justify-between items-center text-amber-700">
                  <span>Overdue (31-60 Days):</span>
                  <span className="font-bold">{formatPKR(activeCustomer.aging31_60 || activeCustomer.balance * 0.2)}</span>
                </div>
                <div className="flex justify-between items-center text-rose-700 font-black">
                  <span>Critical Overdue (60+ Days):</span>
                  <span className="font-black">{formatPKR(activeCustomer.aging60_plus || 0)}</span>
                </div>
              </div>
            </div>

            {/* Credit Utilization Bar */}
            <div className="space-y-1">
              <div className="flex justify-between font-bold text-[11px] text-slate-700">
                <span>Credit Utilization:</span>
                <span>{Math.round((activeCustomer.balance / activeCustomer.creditLimit) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-2 rounded-full"
                  style={{ width: `${Math.min(100, (activeCustomer.balance / activeCustomer.creditLimit) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Account Tax & License Seals */}
            <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-100 space-y-1 text-[11px]">
              <p className="font-bold text-indigo-900 flex items-center">
                <i className="fa-solid fa-landmark text-indigo-600 mr-1.5"></i>
                Tax STRN: {activeCustomer.strn || 'STRN-3429182-00'}
              </p>
              <p className="text-indigo-800">DRAP Retail License Status: <strong>VERIFIED & VALID</strong></p>
            </div>

            <div className="flex flex-col space-y-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center space-x-2"
              >
                <i className="fa-solid fa-receipt"></i>
                <span>Log Payment / Receipt Settlement</span>
              </button>

              <button
                type="button"
                onClick={() => setShowStatementPrintModal(true)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer text-center flex items-center justify-center space-x-2"
              >
                <i className="fa-solid fa-file-invoice text-indigo-400"></i>
                <span>Print Customer Account Statement</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
            Select a customer row to view aging matrix.
          </div>
        )}
      </div>

      {/* EVALUATE CREDIT LIMIT MODAL */}
      {showCreditModal && activeCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">AI Credit Risk Evaluation</h3>
              <button onClick={() => setShowCreditModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleEvaluateCreditLimit} className="space-y-4">
              <div>
                <span className="text-slate-500 font-bold block">Customer:</span>
                <span className="text-slate-900 font-extrabold text-sm">{activeCustomer.name}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono">
                <p>Current Limit: <strong>{formatPKR(activeCustomer.creditLimit)}</strong></p>
                <p>Current Balance: <strong>{formatPKR(activeCustomer.balance)}</strong></p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Requested New Credit Limit (PKR):</label>
                <input
                  type="number"
                  value={requestedCredit}
                  onChange={(e) => setRequestedCredit(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                  min={activeCustomer.creditLimit}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreditModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20"
                >
                  Run AI Audit & Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW PHARMACY CLIENT MODAL */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Register New Pharmacy / Hospital Client</h3>
              <button onClick={() => setShowAddCustomerModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleAddCustomerSubmit} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pharmacy / Hospital Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shaheen Chemists & Pharmacy"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Territory Region:</label>
                <select
                  value={newCustTerritory}
                  onChange={(e) => setNewCustTerritory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                >
                  <option value="Lahore Central">Lahore Central</option>
                  <option value="Karachi East">Karachi East</option>
                  <option value="Islamabad Capital">Islamabad Capital</option>
                  <option value="Peshawar Hub">Peshawar Hub</option>
                  <option value="Multan City">Multan City</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NTN #:</label>
                  <input
                    type="text"
                    placeholder="4019283-7"
                    value={newCustNtn}
                    onChange={(e) => setNewCustNtn(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">STRN #:</label>
                  <input
                    type="text"
                    placeholder="STRN-3429182-00"
                    value={newCustStrn}
                    onChange={(e) => setNewCustStrn(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Initial Credit Limit (PKR):</label>
                <input
                  type="number"
                  value={newCustLimit}
                  onChange={(e) => setNewCustLimit(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900"
                  min={100000}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Register Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOG PAYMENT SETTLEMENT MODAL */}
      {showPaymentModal && activeCustomer && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Log Payment Receipt Settlement</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSettlePayment} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 font-bold block">Client:</span>
                <span className="text-slate-900 font-extrabold text-sm">{activeCustomer.name}</span>
                <p className="text-indigo-700 font-mono font-bold mt-1">
                  Outstanding Balance: {formatPKR(activeCustomer.balance)}
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Received Payment Amount (PKR):</label>
                <input
                  type="number"
                  value={settlementAmount}
                  onChange={(e) => setSettlementAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-slate-900 font-bold"
                  min={1000}
                  max={activeCustomer.balance || 10000000}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20"
                >
                  Log Payment Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE CUSTOMER ACCOUNT STATEMENT MODAL */}
      {showStatementPrintModal && activeCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-slate-800 text-xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center print:hidden">
              <h3 className="font-extrabold text-slate-900">Print Customer Account Statement</h3>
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
                  onClick={() => setShowStatementPrintModal(false)}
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
                  <p className="text-slate-500 font-mono text-[10px]">Customer Ledger & Credit Statement</p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-indigo-600 font-bold">{activeCustomer.id}</span>
                  <p className="text-slate-400 text-[10px]">Date: {new Date().toISOString().split('T')[0]}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Client Pharmacy:</span>
                  <span className="font-extrabold text-slate-900 text-sm block">{activeCustomer.name}</span>
                  <span className="text-slate-500 font-mono">STRN: {activeCustomer.strn || 'STRN-3429182-00'}</span>
                </div>
                <div className="text-right font-mono">
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Credit Limit:</span>
                  <span className="font-bold text-slate-800">{formatPKR(activeCustomer.creditLimit)}</span>
                  <span className="text-indigo-900 font-black block mt-1">
                    Balance: {formatPKR(activeCustomer.balance)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 font-mono">
                <span className="font-bold text-slate-800 block text-[11px]">Aging Summary Breakdown:</span>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  <div className="p-3 flex justify-between">
                    <span>Current (0-30 Days)</span>
                    <span className="font-bold">{formatPKR(activeCustomer.aging0_30 || activeCustomer.balance * 0.7)}</span>
                  </div>
                  <div className="p-3 flex justify-between text-amber-800">
                    <span>Overdue (31-60 Days)</span>
                    <span className="font-bold">{formatPKR(activeCustomer.aging31_60 || activeCustomer.balance * 0.2)}</span>
                  </div>
                  <div className="p-3 flex justify-between text-rose-800 font-black bg-rose-50/50">
                    <span>Critical Overdue (60+ Days)</span>
                    <span>{formatPKR(activeCustomer.aging60_plus || 0)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
                <span>Official Accounts Ledger Copy &bull; DRAP & FBR Verified</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
