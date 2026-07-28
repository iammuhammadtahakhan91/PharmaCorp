import React, { useState } from 'react';
import { Medicine } from '../types';
import { formatPKR } from '../utils/format';

interface WarehouseViewProps {
  warehouse: Medicine[];
  setWarehouse: React.Dispatch<React.SetStateAction<Medicine[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  onOpenWarehouseModal: (item?: Medicine) => void;
}

export const WarehouseView: React.FC<WarehouseViewProps> = ({
  warehouse,
  setWarehouse,
  addAILog,
  onOpenWarehouseModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStorageFilter, setSelectedStorageFilter] = useState('All');

  const handleRemoveItem = (code: string, name: string) => {
    if (confirm(`Are you sure you want to remove pharmaceutical item [${name}] (${code})?`)) {
      setWarehouse((prev) => prev.filter((m) => m.code !== code));
      addAILog('Warehouse AI Agent', 'medium', `Removed medicine record for ${name} (${code}).`);
    }
  };

  const filteredItems = warehouse.filter((w) => {
    // Only show unquarantined items in standard warehouse view
    if (w.quarantined) return false;

    const storage = w.tempStorage || '15°C - 25°C Ambient';
    const matchesStorage = selectedStorageFilter === 'All' || storage.includes(selectedStorageFilter);
    const matchesSearch =
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.batch.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (w.formula && w.formula.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStorage && matchesSearch;
  });

  const criticalLowStockItems = warehouse.filter((w) => !w.quarantined && w.stock < 10);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-warehouse text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Modern Warehouse & Rack Location Audit</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              Warehouse AI Agent Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time aisle/rack bin locator, cold-chain refrigeration tagging (2°C-8°C), GTIN barcode tracking, and automated low stock safety alerts (&lt;10 units).
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenWarehouseModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all flex items-center space-x-2"
        >
          <i className="fa-solid fa-plus"></i>
          <span>Add New Pharmaceutical Item</span>
        </button>
      </div>

      {/* Critical Low Stock (<10 Units) Red Alert Banner */}
      {criticalLowStockItems.length > 0 && (
        <div className="bg-rose-600 text-white p-4 rounded-2xl shadow-md shadow-rose-600/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2.5 rounded-xl text-white text-lg font-bold">
              <i className="fa-solid fa-triangle-exclamation animate-bounce"></i>
            </div>
            <div>
              <span className="font-extrabold text-sm block">
                CRITICAL SAFETY THRESHOLD ALERT (&lt;10 UNITS)
              </span>
              <p className="text-rose-100 text-[11px] mt-0.5">
                {criticalLowStockItems.length} pharmaceutical items have fallen below 10 units! Highlighted in red table rows below for immediate replenishment.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {criticalLowStockItems.map((item) => (
              <span
                key={item.code}
                className="bg-white text-rose-900 font-extrabold px-2.5 py-1 rounded-lg text-[10px] font-mono border border-rose-300"
              >
                {item.name} ({item.stock})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <div className="relative w-full sm:w-80">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400"></i>
          <input
            type="text"
            placeholder="Search medicine name, code, formula, or batch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto">
          <span className="text-slate-400 font-bold text-[11px] whitespace-nowrap">Storage Environment:</span>
          {['All', 'Cold Chain', 'Ambient'].map((env) => (
            <button
              key={env}
              onClick={() => setSelectedStorageFilter(env)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-all ${
                selectedStorageFilter === env
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {env}
            </button>
          ))}
        </div>
      </div>

      {/* Warehouse Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="font-bold text-xs text-slate-800 uppercase">
            Active Warehouse Inventory Racks ({filteredItems.length})
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            Monitored Live by Warehouse AI Agent
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                <th className="py-3 px-4">Code & GTIN</th>
                <th className="py-3 px-4">Medicine Description & Formula</th>
                <th className="py-3 px-4">Aisle / Rack Location</th>
                <th className="py-3 px-4">Storage Temp</th>
                <th className="py-3 px-4">Batch #</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4 text-center">Stock Level</th>
                <th className="py-3 px-4 text-right">Unit Price (PKR)</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredItems.map((w) => {
                const temp = w.tempStorage || '15°C - 25°C Ambient';
                const isCold = temp.includes('Cold Chain');
                const isBelowSafety10 = w.stock < 10;
                const isLowStock = w.stock < w.threshold;

                return (
                  <tr
                    key={w.code}
                    className={`transition-colors ${
                      isBelowSafety10
                        ? 'bg-rose-100/80 hover:bg-rose-200/90 border-l-4 border-l-rose-600 font-semibold'
                        : isLowStock
                        ? 'bg-amber-50/50 hover:bg-amber-100/50'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <span className={`font-extrabold block ${isBelowSafety10 ? 'text-rose-900' : 'text-indigo-600'}`}>
                        {w.code}
                      </span>
                      <span className="text-[10px] text-slate-400 block">{w.gtinBarcode || 'GTIN-89640001'}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`font-bold block ${isBelowSafety10 ? 'text-rose-950 font-black' : 'text-slate-900'}`}>
                        {w.name}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{w.formula || 'Active API'}</span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      <span className="bg-slate-100 px-2 py-1 rounded-md border border-slate-200 text-[11px] font-mono">
                        <i className="fa-solid fa-map-pin text-indigo-500 mr-1"></i>
                        {w.location || 'Aisle 1 - Rack A-01'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${
                          isCold
                            ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {temp}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-600">{w.batch}</td>

                    <td className="py-3.5 px-4 text-slate-600 font-medium">{w.expiry}</td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center space-x-1 ${
                          isBelowSafety10
                            ? 'bg-rose-600 text-white border-2 border-rose-700 shadow-sm animate-pulse'
                            : isLowStock
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isBelowSafety10 && <i className="fa-solid fa-triangle-exclamation mr-1"></i>}
                        <span>{w.stock} units</span>
                        {isBelowSafety10 && <span className="text-[9px] uppercase font-black ml-1">(CRITICAL &lt;10)</span>}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-black text-slate-900">{formatPKR(w.price)}</td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenWarehouseModal(w)}
                          className="p-1.5 bg-slate-100 hover:bg-indigo-50 text-indigo-600 rounded-lg cursor-pointer"
                          title="Edit Medicine"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(w.code, w.name)}
                          className="p-1.5 bg-slate-100 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"
                          title="Remove Medicine"
                        >
                          <i className="fa-solid fa-trash"></i>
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
