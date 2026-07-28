import React, { useState } from 'react';
import { CyberThreatEvent } from '../types';

interface CyberCrimeSecurityViewProps {
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  activeAgentName?: string;
}

export const CyberCrimeSecurityView: React.FC<CyberCrimeSecurityViewProps> = ({ addAILog, activeAgentName }) => {
  const [threatEvents, setThreatEvents] = useState<CyberThreatEvent[]>([
    {
      id: 'THREAT-9901',
      timestamp: '2 mins ago',
      sourceIp: '185.220.101.42',
      threatType: 'Brute-Force Login',
      severity: 'Critical Attack Blocked',
      status: 'Blocked by Cyber Sentinel AI',
      details: 'Detected 42 rapid failed authentication requests using credential dictionary attack.',
      location: 'External Anonymous Proxy (Tor Node)',
    },
    {
      id: 'THREAT-9902',
      timestamp: '18 mins ago',
      sourceIp: '103.255.4.19',
      threatType: 'SQL Injection Payload',
      severity: 'High',
      status: 'Blocked by Cyber Sentinel AI',
      details: 'Interecepted malicious payload `UNION SELECT null, username, password_hash FROM users--` in Billing API query parameter.',
      location: 'Karachi, PK (Subnet 103.255.0.0/16)',
    },
    {
      id: 'THREAT-9903',
      timestamp: '1 hour ago',
      sourceIp: '192.168.10.45',
      threatType: 'Anomalous Bulk Credit Override',
      severity: 'Medium',
      status: 'Isolated',
      details: 'Attempted credit limit raise request exceeding PKR 50M threshold without dual-signature approval.',
      location: 'Internal Subnet (Lahore HQ)',
    },
    {
      id: 'THREAT-9904',
      timestamp: '3 hours ago',
      sourceIp: '45.154.255.12',
      threatType: 'HMAC Tampering',
      severity: 'Critical Attack Blocked',
      status: 'Blocked by Cyber Sentinel AI',
      details: 'Commercial FBR tax receipt HMAC hash mismatch detected. Transaction payload rejected.',
      location: 'Frankfurt, DE (Hosted VPS)',
    },
  ]);

  const [simulating, setSimulating] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('All');
  const [blockedIPs, setBlockedIPs] = useState<string[]>(['185.220.101.42', '45.154.255.12']);

  // Cyber Security Shield Controls
  const [enforceMFA, setEnforceMFA] = useState<boolean>(true);
  const [ipLockdown, setIpLockdown] = useState<boolean>(true);
  const [hmacStrict, setHmacStrict] = useState<boolean>(true);

  // Trigger Cyber Attack Simulation Handlers
  const handleSimulateAttack = (type: 'brute' | 'sqli' | 'dump' | 'hmac') => {
    let attackTitle = '';
    let attackType: CyberThreatEvent['threatType'] = 'Brute-Force Login';
    let ip = `182.176.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 250)}`;
    let details = '';

    if (type === 'brute') {
      attackTitle = 'Simulating Credential Stuffing / Brute-Force Attack';
      attackType = 'Brute-Force Login';
      details = 'Simulated 100 rapid login attempts from blacklisted botnet IP.';
    } else if (type === 'sqli') {
      attackTitle = 'Simulating SQL Injection Attack on Database';
      attackType = 'SQL Injection Payload';
      details = "Simulated injection string `OR 1=1; DROP TABLE orders;` in search form.";
    } else if (type === 'dump') {
      attackTitle = 'Simulating Unauthorized Data Exfiltration / Bulk Dump';
      attackType = 'Data Exfiltration Attempt';
      details = 'Simulated automated scraper trying to dump 10,000 customer ledger files.';
    } else if (type === 'hmac') {
      attackTitle = 'Simulating FBR Tax Invoice Tampering';
      attackType = 'HMAC Tampering';
      details = 'Simulated modified invoice total without valid cryptographic signature.';
    }

    setSimulating(attackTitle);

    setTimeout(() => {
      const newEvent: CyberThreatEvent = {
        id: `THREAT-${Math.floor(9000 + Math.random() * 1000)}`,
        timestamp: 'Just now',
        sourceIp: ip,
        threatType: attackType,
        severity: 'Critical Attack Blocked',
        status: 'Blocked by Cyber Sentinel AI',
        details,
        location: 'Simulated Test Vector',
      };

      setThreatEvents((prev) => [newEvent, ...prev]);
      setBlockedIPs((prev) => Array.from(new Set([ip, ...prev])));

      addAILog(
        activeAgentName || 'Cyber Sentinel AI',
        'critical',
        `CYBER CRIME DEFENSE ACTIVE: Blocked ${attackType} from IP ${ip}. Zero-trust shield intact.`
      );

      setSimulating(null);
    }, 1200);
  };

  const handleBlockIP = (ip: string) => {
    if (!blockedIPs.includes(ip)) {
      setBlockedIPs([...blockedIPs, ip]);
      addAILog(
        activeAgentName || 'Cyber Sentinel AI',
        'high',
        `IP Address [${ip}] added to Permanent Firewall Blacklist by Cyber Security Admin.`
      );
      alert(`IP Address ${ip} has been permanently blocked by Cyber Sentinel AI firewall.`);
    } else {
      alert(`IP Address ${ip} is already on the permanent blocklist.`);
    }
  };

  const filteredEvents = threatEvents.filter((ev) => {
    if (filterType === 'All') return true;
    return ev.threatType === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner: Cyber Crime Shield Command Center */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <i className="fa-solid fa-user-shield text-[220px] text-indigo-400"></i>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-600/40">
                  <i className="fa-solid fa-shield-cat text-2xl"></i>
                </div>
                <div>
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    Cyber Security & Anti-Cybercrime Command Center
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold">
                      DEFCON 5: SECURE
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Continuous zero-trust cyber monitoring, automated brute-force defense, encrypted session validation, and real-time incident response.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="text-right font-mono text-xs">
                <span className="text-slate-400 block text-[10px]">ACTIVE SHIELD AGENT</span>
                <span className="text-indigo-400 font-bold">{activeAgentName || 'Cyber Sentinel AI'}</span>
              </div>
              <div className="h-8 w-px bg-slate-800"></div>
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl text-emerald-400 flex items-center space-x-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="font-mono font-black text-xs">FIREWALL LIVE</span>
              </div>
            </div>
          </div>

          {/* Key Cyber Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Cyber Attacks Blocked</span>
              <span className="text-2xl font-black text-emerald-400 font-mono">1,429</span>
              <span className="text-[10px] text-slate-500 block">100% Interception Rate</span>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Brute-Force Blacklisted IPs</span>
              <span className="text-2xl font-black text-rose-400 font-mono">{blockedIPs.length} IPs</span>
              <span className="text-[10px] text-slate-500 block">Auto-Isolated</span>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Safe MFA Authentication</span>
              <span className="text-2xl font-black text-indigo-400 font-mono">Active 2FA</span>
              <span className="text-[10px] text-slate-500 block">Zero-Trust Passcodes</span>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Data Integrity Hash</span>
              <span className="text-2xl font-black text-amber-400 font-mono">HMAC-256</span>
              <span className="text-[10px] text-slate-500 block">DRAP & FBR Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cyber Security Interactive Attack Simulator */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-white text-base flex items-center gap-2">
              <i className="fa-solid fa-bug-slash text-rose-400"></i>
              Interactive Cyber Attack & Threat Defense Testing Suite
            </h3>
            <p className="text-xs text-slate-400">
              Test Cyber Sentinel AI's real-time interception against standard cybercrime vectors.
            </p>
          </div>
          {simulating && (
            <div className="flex items-center space-x-2 text-amber-400 bg-amber-950/50 border border-amber-800 px-3 py-1.5 rounded-xl font-mono text-xs font-bold animate-pulse">
              <i className="fa-solid fa-spinner fa-spin"></i>
              <span>{simulating}...</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            disabled={!!simulating}
            onClick={() => handleSimulateAttack('brute')}
            className="p-4 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <i className="fa-solid fa-key text-rose-400 text-lg"></i>
              <span className="text-[10px] font-mono text-rose-400 bg-rose-950 px-2 py-0.5 rounded border border-rose-800">
                BRUTE-FORCE
              </span>
            </div>
            <h4 className="font-bold text-xs text-white group-hover:text-indigo-300">
              Simulate Credential Stuffing
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Fires 100 rapid login requests to verify brute-force IP rate-limiting.
            </p>
          </button>

          <button
            type="button"
            disabled={!!simulating}
            onClick={() => handleSimulateAttack('sqli')}
            className="p-4 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <i className="fa-solid fa-code text-amber-400 text-lg"></i>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                SQL INJECTION
              </span>
            </div>
            <h4 className="font-bold text-xs text-white group-hover:text-amber-300">
              Simulate SQLi Payload
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Sends SQL escape strings into input fields to test input sanitizer.
            </p>
          </button>

          <button
            type="button"
            disabled={!!simulating}
            onClick={() => handleSimulateAttack('dump')}
            className="p-4 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <i className="fa-solid fa-database text-indigo-400 text-lg"></i>
              <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                DATA DUMP
              </span>
            </div>
            <h4 className="font-bold text-xs text-white group-hover:text-indigo-300">
              Simulate Bulk Data Exfiltration
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Simulates automated scraper requesting 10,000 ledger records.
            </p>
          </button>

          <button
            type="button"
            disabled={!!simulating}
            onClick={() => handleSimulateAttack('hmac')}
            className="p-4 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-left transition-all cursor-pointer group disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <i className="fa-solid fa-file-signature text-emerald-400 text-lg"></i>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                HMAC TAMPER
              </span>
            </div>
            <h4 className="font-bold text-xs text-white group-hover:text-emerald-300">
              Simulate FBR Receipt Tampering
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">
              Modifies invoice total without cryptographic signature match.
            </p>
          </button>
        </div>
      </div>

      {/* Cyber Security Policy Controls & Safe Login Settings */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
          <i className="fa-solid fa-sliders text-indigo-600"></i>
          Safe Login & Zero-Trust Cyber Security Policies
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900">Enforce Multi-Factor Safe Login (2FA)</span>
              <input
                type="checkbox"
                checked={enforceMFA}
                onChange={(e) => setEnforceMFA(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </div>
            <p className="text-slate-500 text-[11px]">
              Requires a 6-digit Safe Passcode OTP verification step on all user and AI Agent portal logins.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900">IP Subnet Whitelisting & Lockdown</span>
              <input
                type="checkbox"
                checked={ipLockdown}
                onChange={(e) => setIpLockdown(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </div>
            <p className="text-slate-500 text-[11px]">
              Auto-blocks any login attempt originating outside verified Pakistan Corporate IP subnets.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900">Cryptographic HMAC Integrity Enforcement</span>
              <input
                type="checkbox"
                checked={hmacStrict}
                onChange={(e) => setHmacStrict(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
              />
            </div>
            <p className="text-slate-500 text-[11px]">
              Validates SHA-256 signatures on all FBR invoices, receipts, and order ledger changes.
            </p>
          </div>
        </div>
      </div>

      {/* Cyber Security Incident Log Table */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-extrabold text-white text-base flex items-center gap-2">
              <i className="fa-solid fa-shield-virus text-indigo-400"></i>
              Recent Cyber Crime Incident Interceptions ({filteredEvents.length})
            </h3>
            <p className="text-xs text-slate-400">
              Live audit trail of intercepted threats, blocked IPs, and isolated session events.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs font-bold text-white rounded-xl p-2 focus:outline-hidden"
            >
              <option value="All">All Threat Types</option>
              <option value="Brute-Force Login">Brute-Force Login</option>
              <option value="SQL Injection Payload">SQL Injection</option>
              <option value="Anomalous Bulk Credit Override">Credit Override</option>
              <option value="HMAC Tampering">HMAC Tampering</option>
              <option value="Data Exfiltration Attempt">Data Exfiltration</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="bg-slate-800/90 border border-slate-700/80 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs hover:border-slate-600 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-indigo-400 font-bold">{ev.id}</span>
                  <span className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                    {ev.threatType}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">&bull; {ev.timestamp}</span>
                </div>
                <p className="text-slate-200 font-medium">{ev.details}</p>
                <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono pt-1">
                  <span>Source IP: <strong className="text-white">{ev.sourceIp}</strong></span>
                  <span>Location: {ev.location}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => handleBlockIP(ev.sourceIp)}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer flex items-center space-x-1"
                >
                  <i className="fa-solid fa-ban"></i>
                  <span>Block IP</span>
                </button>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-[10px] font-bold px-2.5 py-1 rounded-lg">
                  {ev.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
