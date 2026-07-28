import React, { useState, useEffect } from 'react';
import { Employee, AttendanceRecord } from '../types';

interface AttendanceSectionProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  onPunchIn: (record: AttendanceRecord) => void;
  onPunchOut: (recordId: string, punchOutTime: string, overtimeHrs: number) => void;
  onUpdateRecord: (updatedRecord: AttendanceRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onLogAIAttention: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  onDownloadCSV: (data: Record<string, unknown>[], filename: string) => void;
  onNavigateModule: (module: string) => void;
}

export const AttendanceSection: React.FC<AttendanceSectionProps> = ({
  employees,
  attendanceRecords,
  onPunchIn,
  onPunchOut,
  onUpdateRecord,
  onDeleteRecord,
  onLogAIAttention,
  onDownloadCSV,
  onNavigateModule,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '');
  const [punchLocation, setPunchLocation] = useState<string>('Head Office & Biotech Lab - Lahore');
  const [overtimeInput, setOvertimeInput] = useState<number>(0);
  const [notesInput, setNotesInput] = useState<string>('');
  
  // Filters
  const [filterDate, setFilterDate] = useState<string>('2026-07-28');
  const [filterEmp, setFilterEmp] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Live Clock
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedEmp = employees.find((e) => e.id === selectedEmpId) || employees[0];

  // Check if selected employee already punched in today
  const todayStr = '2026-07-28';
  const existingTodayRecord = attendanceRecords.find(
    (r) => r.employeeId === selectedEmp?.id && r.date === todayStr
  );

  const handleQuickPunchIn = () => {
    if (!selectedEmp) return;
    if (existingTodayRecord) {
      alert(`${selectedEmp.name} has already punched in today (${existingTodayRecord.punchIn}).`);
      return;
    }

    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    // Determine status based on time (e.g. past 9:15 AM is Late)
    const currentHour = new Date().getHours();
    const currentMin = new Date().getMinutes();
    const isLate = currentHour > 9 || (currentHour === 9 && currentMin > 15);

    const newRecord: AttendanceRecord = {
      id: `ATT-${Date.now().toString().slice(-6)}`,
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name,
      date: todayStr,
      punchIn: nowStr,
      status: isLate ? 'Late' : 'Present',
      overtimeHours: overtimeInput,
      location: punchLocation,
      verifiedByAI: true,
      notes: notesInput || 'Mobile/RFID Terminal Check-in',
    };

    onPunchIn(newRecord);
    setNotesInput('');
    setOvertimeInput(0);

    onLogAIAttention(
      'HR Attendance AI Sentinel',
      isLate ? 'medium' : 'low',
      `Employee Punch-In Recorded: [${selectedEmp.name}] (${selectedEmp.role}) checked in at ${nowStr}. Status: ${isLate ? 'LATE' : 'PRESENT'}. Facility: ${punchLocation}.`
    );
  };

  const handleQuickPunchOut = (recordId: string) => {
    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    onPunchOut(recordId, nowStr, overtimeInput);
    
    const rec = attendanceRecords.find((r) => r.id === recordId);
    if (rec) {
      onLogAIAttention(
        'HR Attendance AI Sentinel',
        'low',
        `Employee Punch-Out Recorded: [${rec.employeeName}] signed out at ${nowStr}. Overtime logged: ${overtimeInput} hrs.`
      );
    }
  };

  const handleMarkLeave = () => {
    if (!selectedEmp) return;
    const newRecord: AttendanceRecord = {
      id: `ATT-${Date.now().toString().slice(-6)}`,
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name,
      date: todayStr,
      punchIn: 'N/A',
      punchOut: 'N/A',
      status: 'On Leave',
      overtimeHours: 0,
      location: 'Approved Leave',
      verifiedByAI: true,
      notes: notesInput || 'Annual / Medical Leave Approved by HR',
    };

    onPunchIn(newRecord);
    setNotesInput('');
    onLogAIAttention(
      'HR AI Agent',
      'low',
      `Approved Leave Status logged for [${selectedEmp.name}].`
    );
  };

  const handleAIAnomalyScan = () => {
    const missingPunches = employees.filter(
      (emp) => !attendanceRecords.some((r) => r.employeeId === emp.id && r.date === todayStr)
    );

    if (missingPunches.length > 0) {
      const names = missingPunches.map((e) => e.name).join(', ');
      onLogAIAttention(
        'HR Attendance AI Guardian',
        'high',
        `⚠️ ATTENDANCE ANOMALY DETECTED: ${missingPunches.length} active employee(s) have NOT punched in today (${todayStr}): [${names}]. HR automated notification dispatched.`
      );
      alert(`AI Attendance Scan Complete!\nIdentified ${missingPunches.length} unpunched employee(s):\n${names}`);
    } else {
      onLogAIAttention(
        'HR Attendance AI Guardian',
        'low',
        `✅ ALL EMPLOYEES ACCOUNTED FOR: 100% punch-in compliance verified for today (${todayStr}).`
      );
      alert(`AI Attendance Scan Complete!\n100% compliance. All active employees have recorded punch-ins for today.`);
    }
  };

  // Filtered attendance list
  const filteredRecords = attendanceRecords.filter((r) => {
    if (filterDate && filterDate !== 'all' && r.date !== filterDate) return false;
    if (filterEmp !== 'all' && r.employeeId !== filterEmp) return false;
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = r.employeeName.toLowerCase().includes(q);
      const matchLoc = r.location.toLowerCase().includes(q);
      const matchNotes = (r.notes || '').toLowerCase().includes(q);
      if (!matchName && !matchLoc && !matchNotes) return false;
    }
    return true;
  });

  // Calculate KPIs for selected/filtered view
  const todayRecords = attendanceRecords.filter((r) => r.date === todayStr);
  const totalEmployeesCount = employees.length;
  const presentCount = todayRecords.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const lateCount = todayRecords.filter((r) => r.status === 'Late').length;
  const leaveCount = todayRecords.filter((r) => r.status === 'On Leave' || r.status === 'Absent').length;
  const totalOvertimeToday = todayRecords.reduce((acc, r) => acc + (r.overtimeHours || 0), 0);

  const handleExportCSV = () => {
    const csvData = filteredRecords.map((r) => ({
      'Record ID': r.id,
      Date: r.date,
      'Employee ID': r.employeeId,
      'Employee Name': r.employeeName,
      'Facility Location': r.location,
      'Punch In': r.punchIn,
      'Punch Out': r.punchOut || 'Active Shift',
      Status: r.status,
      'Overtime (Hrs)': r.overtimeHours || 0,
      'AI Verified': r.verifiedByAI ? 'YES' : 'NO',
      Notes: r.notes || '',
    }));
    onDownloadCSV(csvData, `Employee_Attendance_Ledger_${todayStr}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Quick HR / Payroll / FER Sub-Nav Banner */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="bg-amber-500 p-2.5 rounded-xl text-slate-950 font-bold">
            <i className="fa-solid fa-calendar-check text-lg"></i>
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Daily Employee Attendance & Shift Punch Module</h4>
            <p className="text-[11px] text-slate-400">
              Biometric check-in logs, real-time punch status, overtime hours feed into FBR Payroll.
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <button
            onClick={() => onNavigateModule('hr')}
            className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
          >
            <i className="fa-solid fa-id-card text-indigo-400"></i>
            <span>HR Directory</span>
          </button>
          <button
            onClick={() => onNavigateModule('attendance')}
            className="flex-1 md:flex-initial px-3.5 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <i className="fa-solid fa-calendar-check"></i>
            <span>Attendance</span>
          </button>
          <button
            onClick={() => onNavigateModule('payroll')}
            className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
          >
            <i className="fa-solid fa-money-check-dollar text-emerald-400"></i>
            <span>Payroll Slips</span>
          </button>
          <button
            onClick={() => onNavigateModule('reports')}
            className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
          >
            <i className="fa-solid fa-chart-column text-amber-400"></i>
            <span>FER Reports</span>
          </button>
        </div>
      </div>

      {/* KPI STAT CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg font-bold">
            <i className="fa-solid fa-users"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Staff</div>
            <div className="text-lg font-extrabold text-slate-900">{totalEmployeesCount} Active</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg font-bold">
            <i className="fa-solid fa-user-check"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Present Today</div>
            <div className="text-lg font-extrabold text-emerald-600">
              {presentCount} / {totalEmployeesCount}
              <span className="text-xs text-slate-500 font-normal ml-1">
                ({totalEmployeesCount ? Math.round((presentCount / totalEmployeesCount) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg font-bold">
            <i className="fa-solid fa-clock-rotate-left"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Late Check-ins</div>
            <div className="text-lg font-extrabold text-amber-600">{lateCount} Staff</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-lg font-bold">
            <i className="fa-solid fa-user-xmark"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Leave / Absent</div>
            <div className="text-lg font-extrabold text-rose-600">{leaveCount} Staff</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-3 col-span-2 md:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-lg font-bold">
            <i className="fa-solid fa-business-time"></i>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Overtime Today</div>
            <div className="text-lg font-extrabold text-purple-600">{totalOvertimeToday} Hours</div>
          </div>
        </div>
      </div>

      {/* REAL-TIME PUNCH-IN & PUNCH-OUT ACTION TERMINAL */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center space-x-2">
              <i className="fa-solid fa-fingerprint text-indigo-600"></i>
              <span>Live Biometric & Geo-Fence Punch Terminal</span>
            </h3>
            <p className="text-xs text-slate-500">
              Record punch-in / punch-out events for company employees at warehouse depots or biotech facilities.
            </p>
          </div>
          <div className="flex items-center space-x-3 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-mono shadow-inner">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
            <span className="text-slate-400 font-sans">System Time (PKT):</span>
            <span className="font-extrabold text-amber-400 text-sm">{currentTime || '09:00:00 AM'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Select Employee</label>
            <select
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Facility / Depot Location</label>
            <select
              value={punchLocation}
              onChange={(e) => setPunchLocation(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Head Office & Biotech Lab - Lahore">Head Office & Biotech Lab - Lahore</option>
              <option value="Cold-Chain Warehouse Depot #1">Cold-Chain Warehouse Depot #1</option>
              <option value="Islamabad Regional Distribution Hub">Islamabad Regional Distribution Hub</option>
              <option value="Karachi Port Terminal Depot">Karachi Port Terminal Depot</option>
              <option value="Field Sales & Customer Site">Field Sales & Customer Site</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Shift Overtime (Hrs)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="12"
              value={overtimeInput}
              onChange={(e) => setOvertimeInput(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. 1.5"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Punch Notes / Remarks</label>
            <input
              type="text"
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. RFID badge scan, M-2 weather delay"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between pt-2 gap-2">
          <div className="flex items-center space-x-2 text-xs text-slate-500">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
              <i className="fa-solid fa-shield-check mr-1"></i> Biometric AI Match Active
            </span>
            {existingTodayRecord && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                Punched In Today ({existingTodayRecord.punchIn})
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleMarkLeave}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center space-x-1"
            >
              <i className="fa-solid fa-calendar-minus text-rose-500"></i>
              <span>Mark Approved Leave</span>
            </button>

            {existingTodayRecord && !existingTodayRecord.punchOut ? (
              <button
                onClick={() => handleQuickPunchOut(existingTodayRecord.id)}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center space-x-2"
              >
                <i className="fa-solid fa-right-from-bracket"></i>
                <span>Punch Out ({selectedEmp?.name.split(' ')[0]})</span>
              </button>
            ) : (
              <button
                onClick={handleQuickPunchIn}
                disabled={!!(existingTodayRecord && existingTodayRecord.punchOut)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center space-x-2 disabled:opacity-50"
              >
                <i className="fa-solid fa-right-to-bracket"></i>
                <span>Punch In ({selectedEmp?.name.split(' ')[0]})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ATTENDANCE RECORDS LEDGER TABLE */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Attendance Audit Ledger</h3>
            <p className="text-xs text-slate-500">Daily punch-in logs, total shift durations, and AI verification status.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleAIAnomalyScan}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs px-3.5 py-2 rounded-xl border border-indigo-200 transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <i className="fa-solid fa-robot text-indigo-600"></i>
              <span>AI Absence Scan</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <i className="fa-solid fa-file-csv text-emerald-400"></i>
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* FILTERS TOOLBAR */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Filter Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Employee</label>
            <select
              value={filterEmp}
              onChange={(e) => setFilterEmp(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700"
            >
              <option value="all">All Employees</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="On Leave">On Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search Keywords</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee, facility..."
              className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700"
            />
          </div>
        </div>

        {/* LEDGER TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-500 uppercase border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Date & ID</th>
                <th className="py-3 px-4 font-bold">Employee Name</th>
                <th className="py-3 px-4 font-bold">Facility Location</th>
                <th className="py-3 px-4 font-bold">Punch In</th>
                <th className="py-3 px-4 font-bold">Punch Out</th>
                <th className="py-3 px-4 font-bold">Overtime</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 italic">
                    No attendance records match your active filters.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => {
                  const emp = employees.find((e) => e.id === r.employeeId);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{r.date}</div>
                        <div className="font-mono text-[10px] text-slate-400">{r.id}</div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{r.employeeName}</div>
                        <div className="text-[11px] text-slate-500">{emp?.role || 'Staff Member'}</div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-700 font-medium max-w-[200px] truncate">{r.location}</div>
                        {r.notes && <div className="text-[10px] text-slate-400 italic max-w-[200px] truncate">{r.notes}</div>}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-slate-800">
                        {r.punchIn}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-slate-800">
                        {r.punchOut ? (
                          r.punchOut
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                            Active Shift
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {r.overtimeHours && r.overtimeHours > 0 ? (
                          <span className="font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded text-xs">
                            +{r.overtimeHours} hrs
                          </span>
                        ) : (
                          <span className="text-slate-400">0 hrs</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        {r.status === 'Present' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            <i className="fa-solid fa-circle-check mr-1 text-[9px]"></i> Present
                          </span>
                        )}
                        {r.status === 'Late' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                            <i className="fa-solid fa-clock mr-1 text-[9px]"></i> Late
                          </span>
                        )}
                        {r.status === 'On Leave' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                            <i className="fa-solid fa-calendar-minus mr-1 text-[9px]"></i> On Leave
                          </span>
                        )}
                        {r.status === 'Absent' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                            <i className="fa-solid fa-circle-xmark mr-1 text-[9px]"></i> Absent
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right space-x-2">
                        {!r.punchOut && r.status !== 'On Leave' && (
                          <button
                            onClick={() => handleQuickPunchOut(r.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-2.5 py-1 rounded-lg transition-all"
                            title="Punch Out Employee"
                          >
                            Punch Out
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteRecord(r.id)}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          title="Delete Record"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
