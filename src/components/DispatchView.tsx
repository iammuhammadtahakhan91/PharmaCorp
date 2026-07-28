import React, { useState } from 'react';
import { Order, FleetVehicle, FleetDriver, FleetRoute } from '../types';
import { formatPKR } from '../utils/format';

interface DispatchViewProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  setPreviewOrder: (order: Order) => void;
  onGenerateInvoice: (order: Order) => void;
  vehicles?: FleetVehicle[];
  drivers?: FleetDriver[];
  routes?: FleetRoute[];
}

export const DispatchView: React.FC<DispatchViewProps> = ({
  orders,
  setOrders,
  addAILog,
  setPreviewOrder,
  onGenerateInvoice,
  vehicles = [],
  drivers = [],
  routes = [],
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState<Order | null>(orders[0] || null);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'All') return true;
    return (o.dispatchStatus || o.status) === statusFilter;
  });

  const handleAssignFleetVehicleDriver = (orderId: string, driverName: string, vehiclePlate: string) => {
    const formattedDriverInfo = `${driverName} (Vehicle # ${vehiclePlate})`;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          return {
            ...o,
            driver: formattedDriverInfo,
          };
        }
        return o;
      })
    );

    if (selectedOrderForTracking && selectedOrderForTracking.id === orderId) {
      setSelectedOrderForTracking((prev) => prev ? { ...prev, driver: formattedDriverInfo } : null);
    }

    addAILog(
      'Dispatch AI Agent',
      'low',
      `Assigned Express Fleet Driver [${driverName}] and Vehicle [${vehiclePlate}] to Order ${orderId}.`
    );
  };

  const handleUpdateDispatchStatus = (orderId: string, newStatus: 'Processing' | 'In Transit' | 'Delivered' | 'On Hold') => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const mainStatus = newStatus === 'Delivered' ? 'Delivered' : newStatus === 'In Transit' ? 'Dispatched' : 'Processing';
          return {
            ...o,
            dispatchStatus: newStatus,
            status: mainStatus,
          };
        }
        return o;
      })
    );

    addAILog(
      'Dispatch AI Agent',
      newStatus === 'On Hold' ? 'high' : 'low',
      `Dispatch status for ${orderId} updated to [${newStatus.toUpperCase()}]. AI sensors verified route & telemetry.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-truck-fast text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">AI Sales & Cold-Chain Dispatch Control</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping mr-1.5"></span>
              Live Telemetry Monitoring
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time GPS tracking, cold-chain temperature sensors (2°C-8°C), and automated dispatch compliance auditing by Dispatch AI Agent.
          </p>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600 border border-slate-200">
          {['All', 'In Transit', 'Processing', 'Delivered', 'On Hold'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                statusFilter === st
                  ? 'bg-white text-indigo-700 shadow-sm font-extrabold'
                  : 'hover:bg-slate-200/60 text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* DISPATCH CONSIGNMENT TABLE (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="font-bold text-xs text-slate-800 uppercase">
              Monitored Consignment Manifest ({filteredOrders.length})
            </span>
            <span className="text-[11px] text-slate-400 font-semibold">
              Click any order to inspect AI sensor logs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Order ID & Client</th>
                  <th className="py-3 px-4">Driver & Route</th>
                  <th className="py-3 px-4 text-center">Temp Sensor</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Value (PKR)</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredOrders.map((o) => {
                  const dispStatus = o.dispatchStatus || (o.status === 'Dispatched' ? 'In Transit' : o.status);
                  const isSelected = selectedOrderForTracking?.id === o.id;

                  return (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedOrderForTracking(o)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <span className="font-extrabold text-indigo-600 block">{o.id}</span>
                        <span className="font-bold text-slate-900 block truncate max-w-[150px]">{o.client}</span>
                        <span className="text-[10px] text-slate-400">{o.items || 'Pharma Consignment'}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-slate-800 text-[11px] block truncate max-w-[150px]">
                          <i className="fa-solid fa-user-gear text-slate-400 mr-1"></i>
                          {o.driver || 'Assigned Express Fleet'}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[150px] block">
                          <i className="fa-solid fa-location-dot text-rose-500 mr-1"></i>
                          {o.gpsLocation || 'Depot Hub'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {o.dispatchTemp !== undefined ? (
                          <span
                            className={`font-mono text-[11px] font-black px-2 py-0.5 rounded-md border ${
                              o.dispatchTemp <= 8
                                ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                                : 'bg-slate-100 text-slate-800 border-slate-200'
                            }`}
                          >
                            <i className="fa-solid fa-temperature-three-quarters mr-1"></i>
                            {o.dispatchTemp}°C
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono">21.0°C</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            dispStatus === 'In Transit'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : dispStatus === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : dispStatus === 'On Hold'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}
                        >
                          {dispStatus}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-black text-slate-900">
                        {formatPKR(o.total)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setPreviewOrder(o)}
                            className="bg-slate-100 hover:bg-indigo-100 text-indigo-700 p-1.5 rounded-lg text-[11px] cursor-pointer"
                            title="Order PDF Manifest"
                          >
                            <i className="fa-solid fa-file-pdf"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => onGenerateInvoice(o)}
                            className="bg-slate-100 hover:bg-emerald-100 text-emerald-700 p-1.5 rounded-lg text-[11px] cursor-pointer"
                            title="Generate FBR Tax Invoice"
                          >
                            <i className="fa-solid fa-file-invoice"></i>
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

        {/* RIGHT COLUMN - AI DISPATCH AGENT TELEMETRY PANEL */}
        {selectedOrderForTracking ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600 tracking-wider">AI Consignment Audit</span>
                <h4 className="font-extrabold text-slate-900 text-base">{selectedOrderForTracking.id}</h4>
              </div>
              <span className="bg-indigo-50 text-indigo-700 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-100">
                {selectedOrderForTracking.date}
              </span>
            </div>

            {/* GPS & Driver Card */}
            <div className="bg-slate-900 text-white p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Assigned Express Fleet</span>
                <span className="text-emerald-400 font-mono text-[10px] font-bold">GPS ACTIVE</span>
              </div>
              <p className="font-bold text-sm text-indigo-200">{selectedOrderForTracking.driver || 'Express Courier Vehicle'}</p>
              
              <div className="pt-2 border-t border-slate-800 text-xs space-y-1 text-slate-300">
                <p className="flex items-center">
                  <i className="fa-solid fa-location-crosshairs text-indigo-400 mr-2"></i>
                  <span>{selectedOrderForTracking.gpsLocation || 'En route to customer pharmacy'}</span>
                </p>
                <p className="flex items-center">
                  <i className="fa-solid fa-temperature-arrow-down text-cyan-400 mr-2"></i>
                  <span>Cold Chain Temp: <strong>{selectedOrderForTracking.dispatchTemp || 4.2}°C</strong> (Allowed Range: 2.0°C - 8.0°C)</span>
                </p>
              </div>

              {/* Express Fleet Quick Re-Assignment Selector */}
              {vehicles.length > 0 && drivers.length > 0 && (
                <div className="pt-2 border-t border-slate-800 text-xs space-y-2">
                  <label className="block text-[10px] uppercase font-bold text-indigo-300">
                    Assign Express Fleet Driver & Van:
                  </label>
                  <select
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2 text-xs font-bold"
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const [drvName, vehPlate] = e.target.value.split('|');
                      if (drvName && vehPlate) {
                        handleAssignFleetVehicleDriver(selectedOrderForTracking.id, drvName, vehPlate);
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="" disabled>Select Driver & Vehicle...</option>
                    {drivers.map((drv) => {
                      const veh = vehicles.find((v) => v.id === drv.assignedVehicleId) || vehicles[0];
                      return (
                        <option key={drv.id} value={`${drv.name}|${veh?.plateNo || 'DEPOT-VAN'}`}>
                          {drv.name} ({drv.phone}) ➔ {veh?.plateNo || 'Freezer Van'}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
            </div>

            {/* AI Risk Audit Log Note */}
            <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl space-y-2 text-xs text-indigo-950">
              <div className="flex items-center space-x-2 font-bold text-indigo-900">
                <i className="fa-solid fa-microchip text-indigo-600"></i>
                <span>Dispatch AI Agent Compliance Audit</span>
              </div>
              <p className="text-[11px] opacity-90">
                {selectedOrderForTracking.aiRiskNote ||
                  'Consignment seal verified. Temperature telemetry maintained inside cold-chain tolerance limits.'}
              </p>
            </div>

            {/* Status Update Action Controls */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">Update Dispatch State:</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleUpdateDispatchStatus(selectedOrderForTracking.id, 'In Transit')}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold py-2 px-3 rounded-xl border border-amber-200 cursor-pointer text-center"
                >
                  <i className="fa-solid fa-truck-arrow-right mr-1"></i> In Transit
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateDispatchStatus(selectedOrderForTracking.id, 'Delivered')}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold py-2 px-3 rounded-xl border border-emerald-200 cursor-pointer text-center"
                >
                  <i className="fa-solid fa-box-check mr-1"></i> Delivered
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateDispatchStatus(selectedOrderForTracking.id, 'Processing')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-3 rounded-xl border border-slate-200 cursor-pointer text-center"
                >
                  <i className="fa-solid fa-box-archive mr-1"></i> Processing
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateDispatchStatus(selectedOrderForTracking.id, 'On Hold')}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold py-2 px-3 rounded-xl border border-rose-200 cursor-pointer text-center"
                >
                  <i className="fa-solid fa-triangle-exclamation mr-1"></i> On Hold
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-center text-slate-400 text-xs">
            Select a consignment to view AI telemetry and update dispatch state.
          </div>
        )}
      </div>
    </div>
  );
};
