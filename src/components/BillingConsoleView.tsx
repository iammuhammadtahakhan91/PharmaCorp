import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Receipt, Customer } from '../types';
import { formatPKR } from '../utils/format';

interface BillingConsoleViewProps {
  receipts: Receipt[];
  setReceipts: React.Dispatch<React.SetStateAction<Receipt[]>>;
  customers: Customer[];
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  onOpenLogReceiptModal: () => void;
}

export const BillingConsoleView: React.FC<BillingConsoleViewProps> = ({
  receipts,
  setReceipts,
  customers,
  addAILog,
  onOpenLogReceiptModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCategorizing, setIsCategorizing] = useState<boolean>(false);

  // Heuristic AI categorization classifier function
  const categorizeEntry = (client: string, refNo: string): { category: Receipt['category']; confidence: number } => {
    const text = (client + ' ' + refNo).toLowerCase();

    if (text.includes('pso') || text.includes('fuel') || text.includes('fleet') || text.includes('van') || text.includes('diesel') || text.includes('logistics')) {
      return { category: 'Logistics & Fuel', confidence: 98 };
    }
    if (text.includes('lesco') || text.includes('k-electric') || text.includes('wapda') || text.includes('util') || text.includes('rent') || text.includes('power')) {
      return { category: 'Utilities & Rent', confidence: 99 };
    }
    if (text.includes('fbr') || text.includes('tax') || text.includes('surcharge') || text.includes('srb') || text.includes('pra')) {
      return { category: 'Tax Clearance', confidence: 97 };
    }
    if (text.includes('vend') || text.includes('labs') || text.includes('pharmaceuticals') || text.includes('biohealth') || text.includes('medicraft')) {
      return { category: 'Vendor AP Settlement', confidence: 96 };
    }
    if (text.includes('stationery') || text.includes('office') || text.includes('paper') || text.includes('printer')) {
      return { category: 'Operating Expense', confidence: 94 };
    }

    // Default for pharmacy customers
    return { category: 'Client Collection', confidence: 95 };
  };

  // Run AI Batch Categorization
  const handleBatchAutoCategorize = () => {
    setIsCategorizing(true);
    setTimeout(() => {
      let countUpdated = 0;
      const updated = receipts.map((r) => {
        if (!r.category) {
          const aiRes = categorizeEntry(r.client, r.refNo);
          countUpdated++;
          return {
            ...r,
            category: aiRes.category,
            aiConfidence: aiRes.confidence,
          };
        }
        return r;
      });

      setReceipts(updated);
      setIsCategorizing(false);

      addAILog(
        'Billing & Expense AI Agent',
        'low',
        `AI Auto-Categorization engine completed classification pass across ${countUpdated || receipts.length} payment vouchers.`
      );

      alert(`AI Auto-Categorization Complete!\nCategorized ${countUpdated || 'all'} receipt & expense entries based on reference keywords.`);
    }, 600);
  };

  const filteredReceipts = receipts.filter((r) => {
    const cat = r.category || 'Client Collection';
    const matchesCategory = selectedCategory === 'All' || cat === selectedCategory;
    const matchesSearch =
      r.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.refNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate totals by expense category
  const categoryTotals = receipts.reduce(
    (acc, r) => {
      const cat = r.category || 'Client Collection';
      acc[cat] = (acc[cat] || 0) + r.amount;
      return acc;
    },
    {} as Record<string, number>
  );

  // Color palette map for Donut Chart
  const CATEGORY_COLORS: Record<string, string> = {
    'Client Collection': '#6366f1', // Indigo
    'Vendor AP Settlement': '#10b981', // Emerald
    'Logistics & Fuel': '#f59e0b', // Amber
    'Utilities & Rent': '#06b6d4', // Cyan
    'Tax Clearance': '#f43f5e', // Rose
    'Operating Expense': '#8b5cf6', // Purple
  };

  const totalExpenseAmount: number = (Object.values(categoryTotals) as number[]).reduce((sum: number, val: number) => sum + val, 0);

  const chartData = (Object.entries(categoryTotals) as [string, number][]).map(([catName, val]) => ({
    name: catName,
    value: val,
    percentage: totalExpenseAmount > 0 ? ((val / totalExpenseAmount) * 100).toFixed(1) : '0',
    color: CATEGORY_COLORS[catName] || '#64748b',
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-receipt text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Billing & AI Expense Categorization Console</h3>
            <span className="bg-indigo-100 text-indigo-700 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-indigo-200">
              AI Classifier Engine Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Automatically parses client collections, vendor AP settlements, logistics fuel, utilities, and operating expenses with confidence scores.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleBatchAutoCategorize}
            disabled={isCategorizing}
            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5"
          >
            <i className={`fa-solid fa-wand-magic-sparkles ${isCategorizing ? 'animate-spin' : ''}`}></i>
            <span>{isCategorizing ? 'Categorizing...' : 'Run AI Auto-Categorize All'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLogReceiptModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center space-x-1.5"
          >
            <i className="fa-solid fa-plus"></i>
            <span>Log Voucher / Receipt</span>
          </button>
        </div>
      </div>

      {/* AI Expense Categorization Donut Chart Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative min-h-[220px]">
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  cursor="pointer"
                  onClick={(entry) => setSelectedCategory(selectedCategory === entry.name ? 'All' : entry.name)}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={entry.color}
                      stroke={selectedCategory === entry.name ? '#1e1b4b' : 'none'}
                      strokeWidth={selectedCategory === entry.name ? 3 : 0}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => [formatPKR(val), 'Amount']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '0.75rem',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 'bold',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Donut Inner Summary Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Volume</span>
            <span className="text-base font-black text-slate-900 font-mono mt-0.5">
              {formatPKR(totalExpenseAmount)}
            </span>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full mt-1">
              {receipts.length} Vouchers
            </span>
          </div>
        </div>

        {/* Categories Legend & Distribution breakdown */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <i className="fa-solid fa-chart-pie text-indigo-600"></i>
              <span>AI Categorized Expense & Revenue Breakdown</span>
            </h4>
            <span className="text-[11px] text-slate-400 font-semibold">Click category to filter</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {chartData.map((item) => {
              const isSelected = selectedCategory === item.name;
              return (
                <div
                  key={item.name}
                  onClick={() => setSelectedCategory(isSelected ? 'All' : item.name)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md scale-[1.01]'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 overflow-hidden">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="font-extrabold text-xs truncate">{item.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2 font-mono">
                    <span className="font-black text-xs block">{formatPKR(item.value)}</span>
                    <span className={`text-[10px] ${isSelected ? 'text-indigo-300' : 'text-slate-500'}`}>
                      {item.percentage}% of total
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Expense Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
        {[
          { label: 'Client Collections', key: 'Client Collection', color: 'indigo', icon: 'fa-hand-holding-dollar' },
          { label: 'Vendor AP Settlement', key: 'Vendor AP Settlement', color: 'emerald', icon: 'fa-truck-field' },
          { label: 'Logistics & Fuel', key: 'Logistics & Fuel', color: 'amber', icon: 'fa-gas-pump' },
          { label: 'Utilities & Rent', key: 'Utilities & Rent', color: 'cyan', icon: 'fa-bolt' },
          { label: 'Tax Clearance', key: 'Tax Clearance', color: 'rose', icon: 'fa-landmark' },
        ].map((c) => (
          <div
            key={c.key}
            onClick={() => setSelectedCategory(selectedCategory === c.key ? 'All' : c.key)}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${
              selectedCategory === c.key
                ? 'bg-indigo-900 text-white border-indigo-900 shadow-md'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-extrabold text-[10px] uppercase opacity-80">{c.label}</span>
              <i className={`fa-solid ${c.icon} text-sm opacity-70`}></i>
            </div>
            <span className="font-black text-base block">{formatPKR(categoryTotals[c.key] || 0)}</span>
          </div>
        ))}
      </div>

      {/* Search and Category Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
        <div className="relative w-full md:w-80">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400"></i>
          <input
            type="text"
            placeholder="Search reference # or client name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto">
          <span className="text-slate-400 font-bold text-[11px] whitespace-nowrap">Category:</span>
          {['All', 'Client Collection', 'Vendor AP Settlement', 'Logistics & Fuel', 'Utilities & Rent', 'Tax Clearance'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Receipts & Expense Vouchers Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="font-bold text-xs text-slate-800 uppercase">
            Categorized Payment Receipts ({filteredReceipts.length})
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            Monitored by Billing & Expense AI Agent
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <th className="py-3 px-4">Receipt ID</th>
                <th className="py-3 px-4">Entity / Beneficiary</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 font-mono">Reference #</th>
                <th className="py-3 px-4">AI Expense Category</th>
                <th className="py-3 px-4 text-center">Confidence</th>
                <th className="py-3 px-4 text-right">Amount (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredReceipts.map((r) => {
                const cat = r.category || categorizeEntry(r.client, r.refNo).category;
                const conf = r.aiConfidence || categorizeEntry(r.client, r.refNo).confidence;

                return (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-indigo-600">{r.id}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.client}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{r.method}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{r.refNo}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          cat === 'Client Collection'
                            ? 'bg-indigo-100 text-indigo-800'
                            : cat === 'Vendor AP Settlement'
                            ? 'bg-emerald-100 text-emerald-800'
                            : cat === 'Logistics & Fuel'
                            ? 'bg-amber-100 text-amber-800'
                            : cat === 'Utilities & Rent'
                            ? 'bg-cyan-100 text-cyan-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {cat}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {conf}% Match
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-slate-900">
                      {formatPKR(r.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
