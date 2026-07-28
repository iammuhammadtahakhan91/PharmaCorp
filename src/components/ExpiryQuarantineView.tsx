import React, { useState } from 'react';
import { Medicine } from '../types';
import { formatPKR } from '../utils/format';

interface ExpiryQuarantineViewProps {
  warehouse: Medicine[];
  setWarehouse: React.Dispatch<React.SetStateAction<Medicine[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const ExpiryQuarantineView: React.FC<ExpiryQuarantineViewProps> = ({
  warehouse,
  setWarehouse,
  addAILog,
}) => {
  const [filterType, setFilterType] = useState<'All' | 'NearExpiry' | 'Quarantined'>('All');

  const today = new Date('2026-07-28');

  // Identify expired or near expiry (<90 days)
  const itemsWithExpiryRisk = warehouse.filter((w) => {
    if (w.quarantined) return true;

    const expDate = new Date(w.expiry);
    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diffDays <= 90;
  });

  const filtered = itemsWithExpiryRisk.filter((w) => {
    if (filterType === 'Quarantined') return w.quarantined;
    if (filterType === 'NearExpiry') return !w.quarantined;
    return true;
  });

  const handleApplyAIMarkdown = (code: string, discount: number) => {
    setWarehouse((prev) =>
      prev.map((w) => (w.code === code ? { ...w, discountRate: discount } : w))
    );

    addAILog(
      'Expiry AI Agent',
      'low',
      `Applied ${discount}% AI Markdown clearance discount to near-expiry item [${code}].`
    );
  };

  const handleQuarantineItem = (code: string, name: string) => {
    setWarehouse((prev) =>
      prev.map((w) => (w.code === code ? { ...w, quarantined: true, location: 'Quarantine Bin Q-01' } : w))
    );

    addAILog(
      'Expiry AI Agent',
      'high',
      `Moved pharmaceutical item [${name}] (${code}) to Quarantine Isolation Bin Q-01.`
    );
  };

  const handleGenerateRTV = (code: string, name: string, batch: string) => {
    addAILog(
      'Expiry AI Agent',
      'medium',
      `Generated Vendor Return Note (RTV-2026-${code}) for manufacturer batch recall.`
    );

    alert(`Vendor Return Note (RTV) Generated!\nBatch [${batch}] for [${name}] archived for credit claim.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-rose-600 text-white p-2 rounded-xl shadow-md shadow-rose-600/30">
              <i className="fa-solid fa-triangle-exclamation text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Expiry Risk & Quarantine Isolation Vault</h3>
            <span className="bg-rose-100 text-rose-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-rose-200">
              DRAP Compliance Audit Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Monitors pharmaceutical stock expiring within 90 days, automated AI clearance markdown pricing, and batch quarantine isolation for Vendor Returns (RTV).
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600 border border-slate-200">
          {[
            { id: 'All', label: 'All Alerts' },
            { id: 'NearExpiry', label: 'Near Expiry (<90d)' },
            { id: 'Quarantined', label: 'Quarantine Isolation' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id as any)}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                filterType === f.id
                  ? 'bg-white text-rose-700 shadow-sm font-extrabold'
                  : 'hover:bg-slate-200/60 text-slate-600'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="font-bold text-xs text-slate-800 uppercase">
            Audited Batches Needing Action ({filtered.length})
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            Monitored Live by Expiry AI Agent
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <th className="py-3 px-4">Code & Batch</th>
                <th className="py-3 px-4">Medicine Description</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4 text-center">Days Remaining</th>
                <th className="py-3 px-4 text-center">AI Markdown Discount</th>
                <th className="py-3 px-4 text-center">Quarantine Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((w) => {
                const expDate = new Date(w.expiry);
                const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
                const isExpired = diffDays <= 0;

                return (
                  <tr key={w.code} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-extrabold text-indigo-600 block">{w.code}</span>
                      <span className="text-[10px] text-slate-400 block">{w.batch}</span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-900">{w.name}</td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700">{w.expiry}</td>

                    <td className="py-3.5 px-4 text-center font-bold">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                          isExpired
                            ? 'bg-rose-900 text-white'
                            : diffDays <= 30
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isExpired ? 'EXPIRED' : `${diffDays} Days`}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {w.discountRate ? (
                        <span className="bg-emerald-100 text-emerald-800 font-black px-2.5 py-1 rounded-lg border border-emerald-200">
                          {w.discountRate}% OFF
                        </span>
                      ) : (
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            type="button"
                            onClick={() => handleApplyAIMarkdown(w.code, 20)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded border border-indigo-200 text-[10px] cursor-pointer"
                          >
                            20%
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplyAIMarkdown(w.code, 35)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded border border-indigo-200 text-[10px] cursor-pointer"
                          >
                            35%
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {w.quarantined ? (
                        <span className="bg-rose-100 text-rose-800 font-black text-[10px] px-2.5 py-1 rounded-full border border-rose-200">
                          ISOLATED IN BIN Q-01
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">Standard Stock</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {!w.quarantined && (
                          <button
                            type="button"
                            onClick={() => handleQuarantineItem(w.code, w.name)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-2.5 py-1 rounded-lg border border-rose-200 cursor-pointer"
                          >
                            <i className="fa-solid fa-ban mr-1"></i> Quarantine
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleGenerateRTV(w.code, w.name, w.batch)}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded-lg border border-indigo-200 cursor-pointer"
                        >
                          <i className="fa-solid fa-file-export mr-1"></i> Issue RTV
                        </button>
                      </div>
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
