import React from 'react';
import { AIAlert } from '../types';

interface AIModalProps {
  isOpen: boolean;
  alerts: AIAlert[];
  onClose: () => void;
}

export const AIModal: React.FC<AIModalProps> = ({ isOpen, alerts, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden text-white">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600/20 border border-indigo-500/40 p-2.5 rounded-xl text-indigo-400">
              <i className="fa-solid fa-microchip text-xl"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-white">AI Security & Agent Supervisory Feed</h3>
              <p className="text-xs text-slate-400">Live multi-agent operational & audit trail.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 cursor-pointer">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">No security alerts recorded yet.</p>
          ) : (
            alerts.map((a) => (
              <div
                key={a.id}
                className="bg-slate-800/80 border border-slate-700/60 p-4 rounded-xl flex items-start justify-between space-x-4"
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-2 rounded-lg mt-0.5 ${
                      a.severity === 'critical'
                        ? 'bg-rose-500/20 text-rose-400'
                        : a.severity === 'high'
                        ? 'bg-amber-500/20 text-amber-400'
                        : a.severity === 'medium'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-indigo-500/20 text-indigo-400'
                    }`}
                  >
                    <i className="fa-solid fa-shield-halved text-sm"></i>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-white">{a.agent}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold uppercase ${
                          a.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : a.severity === 'high'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {a.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{a.msg}</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">{a.time}</span>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span className="flex items-center">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
            All AI Supervisory Agents Live & Logging
          </span>
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Close Feed
          </button>
        </div>
      </div>
    </div>
  );
};
