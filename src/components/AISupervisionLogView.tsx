import React, { useState } from 'react';
import { AIAlert } from '../types';

interface AISupervisionLogViewProps {
  aiAlerts: AIAlert[];
}

export const AISupervisionLogView: React.FC<AISupervisionLogViewProps> = ({ aiAlerts }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');

  // Extract unique agent names for filter dropdown
  const uniqueAgents = ['All', ...Array.from(new Set(aiAlerts.map((a) => a.agent)))];

  // Filter logic
  const filteredAlerts = aiAlerts.filter((alert) => {
    const matchesSearch =
      searchTerm === '' ||
      alert.msg.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.agent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAgent = selectedAgent === 'All' || alert.agent === selectedAgent;
    const matchesSeverity = selectedSeverity === 'All' || alert.severity === selectedSeverity;

    return matchesSearch && matchesAgent && matchesSeverity;
  });

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedAgent('All');
    setSelectedSeverity('All');
  };

  const getSeverityBadge = (severity: AIAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'high':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'medium':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'low':
      default:
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
          <div>
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <i className="fa-solid fa-microchip text-indigo-400"></i>
              AI Security & Supervisory Network Log
              <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] px-2.5 py-0.5 rounded-full font-mono">
                {filteredAlerts.length} / {aiAlerts.length} Events
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Real-time supervisory audit feed monitoring user actions, order processing, inventory adjustments, and compliance.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-emerald-400 font-mono font-bold text-xs">AI Security Active</span>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-slate-800/90 p-4 rounded-xl border border-slate-700/80 grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          {/* Search Box */}
          <div className="sm:col-span-5 relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-3 text-slate-400"></i>
            <input
              type="text"
              placeholder="Search log messages or agent name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
            />
          </div>

          {/* Filter by Agent Name */}
          <div className="sm:col-span-4">
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="w-full py-2 px-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-hidden focus:border-indigo-500"
            >
              <option value="All">All Agent Types ({uniqueAgents.length - 1})</option>
              {uniqueAgents
                .filter((a) => a !== 'All')
                .map((agent) => (
                  <option key={agent} value={agent}>
                    {agent}
                  </option>
                ))}
            </select>
          </div>

          {/* Filter by Severity Level */}
          <div className="sm:col-span-3">
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full py-2 px-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:outline-hidden focus:border-indigo-500 font-semibold"
            >
              <option value="All">All Severities</option>
              <option value="low">Low Severity</option>
              <option value="medium">Medium Severity</option>
              <option value="high">High Severity</option>
              <option value="critical">Critical Severity</option>
            </select>
          </div>
        </div>

        {/* Severity Quick Pills Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-bold text-[11px]">Quick Filter Severity:</span>
            {['All', 'low', 'medium', 'high', 'critical'].map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSelectedSeverity(sev)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize transition-all cursor-pointer ${
                  selectedSeverity === sev
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {(searchTerm || selectedAgent !== 'All' || selectedSeverity !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline font-bold cursor-pointer"
            >
              <i className="fa-solid fa-rotate-left mr-1"></i> Reset Filters
            </button>
          )}
        </div>

        {/* Log Entries List */}
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((a) => (
              <div
                key={a.id}
                className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl flex items-start justify-between hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg">
                    <i className="fa-solid fa-shield-halved"></i>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{a.agent}</span>
                      <span
                        className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full border ${getSeverityBadge(
                          a.severity
                        )}`}
                      >
                        {a.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{a.msg}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-mono block">{a.time}</span>
                  <span className="text-[9px] text-slate-600 font-mono block mt-0.5">{a.id}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-slate-800/50 p-8 rounded-xl border border-slate-700/50 text-center text-slate-400 text-xs">
              <i className="fa-solid fa-filter text-2xl mb-2 text-slate-500 block"></i>
              <span>No AI supervisory logs matched your filter criteria.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
