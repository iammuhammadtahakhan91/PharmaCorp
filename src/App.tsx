import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Order,
  Customer,
  Vendor,
  Medicine,
  Employee,
  Invoice,
  Receipt,
  AIAlert,
  UserSession,
  FleetVehicle,
  FleetRoute,
  FleetDriver,
  SalaryRecord,
  AttendanceRecord,
} from './types';
import { formatPKR, calculatePakistanTax } from './utils/format';
import {
  initialOrders,
  initialCustomers,
  initialVendors,
  initialWarehouse,
  initialEmployees,
  initialInvoices,
  initialReceipts,
  initialAIAlerts,
  initialFleetVehicles,
  initialFleetRoutes,
  initialFleetDrivers,
  initialSalaryHistoryRecords,
  initialAttendanceRecords,
} from './data/initialData';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AIModal } from './components/AIModal';
import { SalaryModal } from './components/SalaryModal';
import { SalaryHistoryModal } from './components/SalaryHistoryModal';
import { AttendanceSection } from './components/AttendanceSection';
import { OrderPdfModal } from './components/OrderPdfModal';
import { InvoicePdfModal } from './components/InvoicePdfModal';
import { VendorModal } from './components/VendorModal';
import { WarehouseModal } from './components/WarehouseModal';
import { HrModal } from './components/HrModal';
import { ReceiptModal } from './components/ReceiptModal';
import { FinancialReportsView } from './components/FinancialReportsView';
import { OrderBookingView } from './components/OrderBookingView';
import { DispatchView } from './components/DispatchView';
import { ExpressFleetView } from './components/ExpressFleetView';
import { BillingConsoleView } from './components/BillingConsoleView';
import { TaxInvoicingView } from './components/TaxInvoicingView';
import { CustomersLedgerView } from './components/CustomersLedgerView';
import { VendorsView } from './components/VendorsView';
import { WarehouseView } from './components/WarehouseView';
import { ExpiryQuarantineView } from './components/ExpiryQuarantineView';
import { PosCounterView } from './components/PosCounterView';
import { PredictiveAnalyticsSection } from './components/PredictiveAnalyticsSection';
import { TopMedicinesStockChart } from './components/TopMedicinesStockChart';
import { AISupervisionLogView } from './components/AISupervisionLogView';
import { CyberCrimeSecurityView } from './components/CyberCrimeSecurityView';
import { AIToastContainer, ToastMessage } from './components/AIToastContainer';
import { DatabaseBackupModal, BackupSnapshot } from './components/DatabaseBackupModal';
import {
  seedAllCollections,
  subscribeCollection,
  saveDocument,
  removeDocument
} from './lib/firestoreSync';

export default function App() {
  // --- AUTHENTICATION & SAFE MFA STATE ---
  const [user, setUser] = useState<UserSession | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [loginTab, setLoginTab] = useState<'standard' | 'ai-agent'>('standard');
  const [requireMFA, setRequireMFA] = useState<boolean>(true);
  const [showMFAModal, setShowMFAModal] = useState<boolean>(false);
  const [mfaCode, setMfaCode] = useState<string>('');
  const [mfaError, setMfaError] = useState<string>('');
  const [pendingSession, setPendingSession] = useState<UserSession | null>(null);

  // Named AI Agents List
  const namedAIAgents = [
    {
      id: 'agent-cybersentinel',
      name: 'Cyber Sentinel AI',
      email: 'cybersentinel@ai.pharmacorp.local',
      role: 'Cyber Sentinel AI - Security Supervisor',
      department: 'Cyber Threat Defense Unit',
      icon: 'fa-shield-cat',
      color: 'from-rose-600 to-indigo-600',
      badge: 'Security & Anti-Cybercrime',
      desc: 'Monitors network threat signatures, brute-force IP rate-limiting, and zero-trust session integrity.',
    },
    {
      id: 'agent-drap',
      name: 'DRAP Compliance Supervisor AI',
      email: 'drap.compliance@ai.pharmacorp.local',
      role: 'DRAP Compliance Supervisor AI',
      department: 'Regulatory Compliance',
      icon: 'fa-file-shield',
      color: 'from-emerald-600 to-teal-600',
      badge: 'Regulatory & Batch Inspector',
      desc: 'Validates Drug Regulatory Authority of Pakistan batch licenses, formulas, and quarantine clearance.',
    },
    {
      id: 'agent-pv',
      name: 'Pharmacovigilance & Batch Safety Agent',
      email: 'pharmacovigilance@ai.pharmacorp.local',
      role: 'Pharmacovigilance & Batch Safety Agent',
      department: 'Quality & Cold Chain Safety',
      icon: 'fa-temperature-arrow-down',
      color: 'from-sky-600 to-blue-600',
      badge: 'Cold Chain & Expiry Safety',
      desc: 'Monitors cold-chain dispatch temperature sensors (2-8°C), expiry dates, and batch recall alerts.',
    },
    {
      id: 'agent-fbr',
      name: 'FBR Tax Audit & Clearance Agent',
      email: 'fbr.tax@ai.pharmacorp.local',
      role: 'FBR Tax Audit & Clearance Agent',
      department: 'Commercial Invoicing & GST',
      icon: 'fa-file-invoice-dollar',
      color: 'from-amber-600 to-orange-600',
      badge: 'FBR GST & Tax Clearance',
      desc: 'Audits 18% GST calculations, withholding schedules, and generates official FBR tax QR references.',
    },
    {
      id: 'agent-scm',
      name: 'Supply Chain & SCM Lead AI',
      email: 'supplychain@ai.pharmacorp.local',
      role: 'Supply Chain Lead AI',
      department: 'Procurement & Logistics',
      icon: 'fa-truck-arrow-right',
      color: 'from-purple-600 to-indigo-600',
      badge: 'Inventory Velocity & Procurement',
      desc: 'Predicts stock depletion velocity, evaluates vendor lead times, and manages AP settlements.',
    },
    {
      id: 'agent-hr-payroll',
      name: 'HR, Payroll & FER Guardian AI',
      email: 'hr.payroll@ai.pharmacorp.local',
      role: 'HR, Payroll & FER Guardian AI Agent',
      department: 'Human Resources & Payroll Compliance',
      icon: 'fa-id-badge',
      color: 'from-indigo-600 to-purple-600',
      badge: 'HR, Payroll & FER Specialist',
      desc: 'Monitors employee banking, payroll budget caps (PKR 300k cap), FBR tax withholding, and FER financial expense reports.',
    },
  ];

  // --- APP NAVIGATION & SEARCH STATE ---
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // --- MODAL VISIBILITY STATES ---
  const [showAIModal, setShowAIModal] = useState(false);

  // PDF Preview Modals
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [previewSalaryEmp, setPreviewSalaryEmp] = useState<Employee | null>(null);

  // CRUD Modals
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [vendorToEdit, setVendorToEdit] = useState<Vendor | null>(null);

  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<Medicine | null>(null);

  const [showHrModal, setShowHrModal] = useState(false);
  const [empToEdit, setEmpToEdit] = useState<Employee | null>(null);

  const [showSalaryHistoryModal, setShowSalaryHistoryModal] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // --- CORE DATA STATES ---
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);
  const [warehouse, setWarehouse] = useState<Medicine[]>(initialWarehouse);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [salaryRecords, setSalaryRecords] = useState<SalaryRecord[]>(initialSalaryHistoryRecords);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialAttendanceRecords);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [receipts, setReceipts] = useState<Receipt[]>(initialReceipts);
  const [aiAlerts, setAiAlerts] = useState<AIAlert[]>(initialAIAlerts);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [fleetVehicles, setFleetVehicles] = useState<FleetVehicle[]>(initialFleetVehicles);
  const [fleetRoutes, setFleetRoutes] = useState<FleetRoute[]>(initialFleetRoutes);
  const [fleetDrivers, setFleetDrivers] = useState<FleetDriver[]>(initialFleetDrivers);

  // Automated Database Backup Cron Simulation State
  const [isBackupModalOpen, setIsBackupModalOpen] = useState<boolean>(false);
  const [cronEnabled, setCronEnabled] = useState<boolean>(true);
  const [cronIntervalSeconds, setCronIntervalSeconds] = useState<number>(60);
  const [backupCountdown, setBackupCountdown] = useState<number>(60);
  const [backupHistory, setBackupHistory] = useState<BackupSnapshot[]>([]);

  // Schedule Toggles & Last Run Timestamps for EOD, EOM, EOY
  const [eodBackupEnabled, setEodBackupEnabled] = useState<boolean>(true);
  const [eomBackupEnabled, setEomBackupEnabled] = useState<boolean>(true);
  const [eoyBackupEnabled, setEoyBackupEnabled] = useState<boolean>(true);
  const [lastEodTime, setLastEodTime] = useState<string>('2026-07-28 23:59 (Scheduled)');
  const [lastEomTime, setLastEomTime] = useState<string>('2026-07-31 23:59 (Scheduled)');
  const [lastEoyTime, setLastEoyTime] = useState<string>('2026-12-31 23:59 (Scheduled)');

  // Function to perform the database & app JSON export backup snapshot
  const performBackupSnapshot = useCallback(
    (
      isManual = false,
      backupType: 'Cron' | 'Manual' | 'End of Day (EOD)' | 'End of Month (EOM)' | 'End of Year (EOY)' = 'Cron'
    ) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const fullDateStr = `${now.toISOString().split('T')[0]} ${timeStr}`;

      const backupData = {
        version: 'PHARMA-ERP-v2026.7',
        exportedAt: now.toISOString(),
        backupType,
        appConfig: {
          organization: 'PHARMACORP ENTERPRISE PAKISTAN',
          currency: 'PKR',
          taxEngine: 'FBR Finance Act 2026 Compliant',
          environment: 'Cloud Database Vault',
          backupSchedule: { eodActive: true, eomActive: true, eoyActive: true },
        },
        collections: {
          customers,
          vendors,
          warehouse,
          orders,
          invoices,
          receipts,
          fleetVehicles,
          fleetDrivers,
          fleetRoutes,
          employees,
          aiAlerts,
        },
      };

      const jsonString = JSON.stringify(backupData, null, 2);
      const recordsCount =
        customers.length +
        vendors.length +
        warehouse.length +
        orders.length +
        invoices.length +
        receipts.length +
        fleetVehicles.length +
        fleetDrivers.length;

      const sizeKB = Math.round((jsonString.length / 1024) * 10) / 10;
      const snapPrefix =
        backupType === 'End of Day (EOD)'
          ? 'EOD'
          : backupType === 'End of Month (EOM)'
          ? 'EOM'
          : backupType === 'End of Year (EOY)'
          ? 'EOY'
          : 'BKP';
      const snapId = `${snapPrefix}-${Date.now().toString().slice(-6)}`;

      const snapshot: BackupSnapshot = {
        id: snapId,
        timestamp: fullDateStr,
        sizeKB,
        collectionsCount: Object.keys(backupData.collections).length,
        recordsCount,
        status: 'Verified & Encrypted',
        autoGenerated: !isManual,
        backupType,
        backupCategory: 'Full Database & App State',
        jsonData: jsonString,
      };

      setBackupHistory((prev) => [snapshot, ...prev].slice(0, 30));

      // Update timestamp trackers
      if (backupType === 'End of Day (EOD)') setLastEodTime(fullDateStr);
      if (backupType === 'End of Month (EOM)') setLastEomTime(fullDateStr);
      if (backupType === 'End of Year (EOY)') setLastEoyTime(fullDateStr);

      addAILog(
        'Database Redundancy AI Cron Agent',
        'low',
        `${backupType} Database & App backup executed (${snapId}). Compiled ${recordsCount} records across 11 collections (${sizeKB} KB).`
      );
    },
    [customers, vendors, warehouse, orders, invoices, receipts, fleetVehicles, fleetDrivers, fleetRoutes, employees, aiAlerts]
  );

  // Seed initial backup snapshot
  useEffect(() => {
    performBackupSnapshot(false);
  }, []);

  // Recurring automated backup cron-job timer simulation
  useEffect(() => {
    if (!cronEnabled) return;

    const timer = setInterval(() => {
      setBackupCountdown((prev) => {
        if (prev <= 1) {
          performBackupSnapshot(false);
          return cronIntervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cronEnabled, cronIntervalSeconds, performBackupSnapshot]);

  const handleRestoreBackup = (snapshot: BackupSnapshot) => {
    try {
      const parsed = JSON.parse(snapshot.jsonData);
      if (parsed?.collections) {
        if (parsed.collections.customers) setCustomers(parsed.collections.customers);
        if (parsed.collections.vendors) setVendors(parsed.collections.vendors);
        if (parsed.collections.warehouse) setWarehouse(parsed.collections.warehouse);
        if (parsed.collections.orders) setOrders(parsed.collections.orders);
        if (parsed.collections.invoices) setInvoices(parsed.collections.invoices);
        if (parsed.collections.receipts) setReceipts(parsed.collections.receipts);
        if (parsed.collections.fleetVehicles) setFleetVehicles(parsed.collections.fleetVehicles);
        if (parsed.collections.fleetDrivers) setFleetDrivers(parsed.collections.fleetDrivers);
        if (parsed.collections.fleetRoutes) setFleetRoutes(parsed.collections.fleetRoutes);
        if (parsed.collections.employees) setEmployees(parsed.collections.employees);

        addAILog(
          'Database Recovery AI Agent',
          'high',
          `Restored ERP database snapshot ${snapshot.id} (${snapshot.timestamp}). All collections restored.`
        );
        alert(`Database Restoration Successful!\nRestored state from snapshot ${snapshot.id}.`);
      }
    } catch (err) {
      alert('Failed to parse backup snapshot JSON content.');
    }
  };

  // Booking Form State
  const [bookingClient, setBookingClient] = useState(customers[0]?.name || '');
  const [bookingMed, setBookingMed] = useState(warehouse[0]?.code || '');
  const [bookingQty, setBookingQty] = useState(50);

  // Helper to append events directly to the AI Security Feed
  const addAILog = useCallback((
    agent: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    msg: string
  ) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const alertId = `a-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const newAlert: AIAlert = {
      id: alertId,
      agent,
      time: 'Just now',
      severity,
      msg,
    };
    setAiAlerts((prev) => [newAlert, ...prev]);
    saveDocument('aiAlerts', alertId, newAlert);

    // Automated Toast Notification
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      agent,
      severity,
      msg,
      time: timeNow,
    };
    setToasts((prev) => [newToast, ...prev].slice(0, 4));
  }, []);

  // --- FIRESTORE DATABASE REAL-TIME SUBSCRIPTION & SEEDING ---
  useEffect(() => {
    seedAllCollections().then(() => {
      const unsubOrders = subscribeCollection<Order>('orders', (data) => setOrders(data), initialOrders);
      const unsubCustomers = subscribeCollection<Customer>('customers', (data) => setCustomers(data), initialCustomers);
      const unsubVendors = subscribeCollection<Vendor>('vendors', (data) => setVendors(data), initialVendors);
      const unsubWarehouse = subscribeCollection<Medicine>('medicines', (data) => setWarehouse(data), initialWarehouse);
      const unsubEmployees = subscribeCollection<Employee>('employees', (data) => setEmployees(data), initialEmployees);
      const unsubInvoices = subscribeCollection<Invoice>('invoices', (data) => setInvoices(data), initialInvoices);
      const unsubReceipts = subscribeCollection<Receipt>('receipts', (data) => setReceipts(data), initialReceipts);
      const unsubAlerts = subscribeCollection<AIAlert>('aiAlerts', (data) => setAiAlerts(data), initialAIAlerts);
      const unsubVehicles = subscribeCollection<FleetVehicle>('fleetVehicles', (data) => setFleetVehicles(data), initialFleetVehicles);
      const unsubRoutes = subscribeCollection<FleetRoute>('fleetRoutes', (data) => setFleetRoutes(data), initialFleetRoutes);
      const unsubDrivers = subscribeCollection<FleetDriver>('fleetDrivers', (data) => setFleetDrivers(data), initialFleetDrivers);

      return () => {
        unsubOrders();
        unsubCustomers();
        unsubVendors();
        unsubWarehouse();
        unsubEmployees();
        unsubInvoices();
        unsubReceipts();
        unsubAlerts();
        unsubVehicles();
        unsubRoutes();
        unsubDrivers();
      };
    });
  }, []);

  // Listen for browser print dialog invocation and trigger AI Security audit toast notification
  useEffect(() => {
    const handleAfterPrint = () => {
      addAILog(
        'AI Cyber Crime & Security Guard',
        'low',
        'Print Dispatch Confirmed: Document print dialog attempt captured & logged to AI Security Audit Vault.'
      );
    };

    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [addAILog]);

  const handleDismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Test Roles Presets
  const testRoles = [
    { email: 'superadmin@pharmacorp.local', pass: 'Admin@123_Secure', title: 'Superadmin' },
    { email: 'sales@pharmacorp.local', pass: 'Sales@123_Local', title: 'Sales Officer' },
    { email: 'accounts@pharmacorp.local', pass: 'Accts@123_Local', title: 'Accounts Officer' },
    { email: 'warehouse@pharmacorp.local', pass: 'Whse@123_Local', title: 'Warehouse Mgr' },
    { email: 'hr@pharmacorp.local', pass: 'HR@123_Local', title: 'HR Manager' },
  ];

  const handleQuickFill = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setLoginError('');
  };

  const initiateLoginSession = (sessionData: UserSession) => {
    if (requireMFA) {
      setPendingSession(sessionData);
      setMfaCode('');
      setMfaError('');
      setShowMFAModal(true);
    } else {
      completeLogin(sessionData);
    }
  };

  const completeLogin = (sessionData: UserSession) => {
    setUser(sessionData);
    setShowMFAModal(false);
    setPendingSession(null);
    addAILog(
      sessionData.isAIAgent ? sessionData.name : 'Security & Auth AI',
      'low',
      `SAFE LOGIN VERIFIED: Session established for ${sessionData.name} (${sessionData.role}). TLS 1.3 256-Bit SSL Encrypted. MFA Passed.`
    );
    setActiveModule('dashboard');
  };

  const handleVerifyMFA = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.trim() !== '639102' && mfaCode.trim().length !== 6) {
      setMfaError('Invalid Safe MFA Passcode. (Use 639102 for instant verification)');
      return;
    }
    if (pendingSession) {
      completeLogin({
        ...pendingSession,
        mfaVerified: true,
        loginIp: '182.176.12.90',
        loginTime: new Date().toLocaleTimeString(),
      });
    }
  };

  const handleSelectAIAgentLogin = (agent: typeof namedAIAgents[0]) => {
    const agentSession: UserSession = {
      email: agent.email,
      name: agent.name,
      role: agent.role,
      department: agent.department,
      allowedModules: [
        'dashboard',
        'booking',
        'sales',
        'billing',
        'invoicing',
        'customers',
        'vendors',
        'warehouse',
        'hr',
        'payroll',
        'ai-supervision',
        'cyber-security',
        'reports',
      ],
      isAIAgent: true,
      agentAvatar: agent.icon,
    };

    initiateLoginSession(agentSession);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoadingAuth(true);

    setTimeout(() => {
      setIsLoadingAuth(false);
      if (!email.trim() || !password.trim()) {
        setLoginError('Please enter both corporate email and password.');
        return;
      }

      const prefix = email.split('@')[0].toLowerCase();

      // Check if email belongs to an AI agent
      const matchedAgent = namedAIAgents.find((a) => a.email.toLowerCase() === email.toLowerCase());
      if (matchedAgent) {
        handleSelectAIAgentLogin(matchedAgent);
        return;
      }

      let roleTitle: UserSession['role'] = 'Administrator';
      let deptName = 'Operations';
      let userAllowedModules: string[] = [
        'dashboard',
        'booking',
        'dispatch',
        'express-fleet',
        'billing',
        'invoicing',
        'customers',
        'vendors',
        'warehouse',
        'expiry',
        'pos',
        'hr',
        'payroll',
        'ai-supervision',
        'cyber-security',
        'reports',
      ];

      if (prefix.includes('super')) {
        roleTitle = 'Superadmin';
        deptName = 'Executive Board';
      } else if (prefix.includes('sales')) {
        roleTitle = 'Sales Officer';
        deptName = 'Sales';
        userAllowedModules = ['dashboard', 'pos', 'express-fleet'];
      } else if (prefix.includes('account')) {
        roleTitle = 'Accounts Officer';
        deptName = 'Finance & Accounts';
        userAllowedModules = ['dashboard', 'customers', 'vendors', 'reports'];
      } else if (prefix.includes('warehouse') || prefix.includes('whse')) {
        roleTitle = 'Warehouse Manager';
        deptName = 'Warehouse Operations';
        userAllowedModules = ['dashboard', 'warehouse', 'express-fleet', 'expiry', 'pos'];
      } else if (prefix.includes('hr')) {
        roleTitle = 'HR Manager';
        deptName = 'Human Resources';
        userAllowedModules = ['dashboard', 'hr', 'attendance', 'payroll', 'reports', 'express-fleet'];
      }

      const nameFormatted = prefix
        .replace(/[^a-z0-9]/gi, ' ')
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      const loggedUser: UserSession = {
        email,
        name: nameFormatted || 'Corporate User',
        role: roleTitle,
        department: deptName,
        allowedModules: userAllowedModules,
      };

      initiateLoginSession(loggedUser);
    }, 300);
  };

  const handleLogout = () => {
    if (user) {
      addAILog('Security & Auth AI', 'low', `User session closed for ${user.email}.`);
    }
    setUser(null);
    setPassword('');
  };

  // --- MULTI-ITEM ORDER BOOKING HANDLER ---
  const handleMultiItemBookOrder = (
    newOrd: Order,
    itemsUpdated: { code: string; qty: number }[]
  ) => {
    setOrders((prev) => [newOrd, ...prev]);
    saveDocument('orders', newOrd.id, newOrd);

    setWarehouse((prevWarehouse) =>
      prevWarehouse.map((med) => {
        const itemUpdate = itemsUpdated.find((u) => u.code === med.code);
        if (itemUpdate) {
          const updatedMed = {
            ...med,
            stock: Math.max(0, med.stock - itemUpdate.qty),
          };
          saveDocument('medicines', med.code, updatedMed);
          return updatedMed;
        }
        return med;
      })
    );

    setCustomers((prevCustomers) =>
      prevCustomers.map((cust) => {
        if (cust.name === newOrd.client) {
          const updatedCust = {
            ...cust,
            balance: cust.balance + newOrd.total,
          };
          saveDocument('customers', cust.id, updatedCust);
          return updatedCust;
        }
        return cust;
      })
    );
  };

  // --- INVOICE GENERATION HANDLER ---
  const handleGenerateInvoice = (ord: Order) => {
    const subtotal = ord.total / 1.18;
    const tax = ord.total - subtotal;
    const newInv: Invoice = {
      id: `INV-${Math.floor(4000 + Math.random() * 9000)}`,
      client: ord.client,
      date: new Date().toISOString().split('T')[0],
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: ord.total,
      status: 'Unpaid',
      fbrRef: `FBR-GST-${Math.floor(10000 + Math.random() * 90000)}-PKR`,
    };

    setInvoices([newInv, ...invoices]);
    saveDocument('invoices', newInv.id, newInv);

    addAILog(
      'Invoicing AI',
      'low',
      `Commercial Tax Invoice ${newInv.id} created for ${ord.client} (Subtotal: ${formatPKR(newInv.subtotal)}, GST 18%: ${formatPKR(newInv.tax)}).`
    );
    alert(`Commercial Tax Invoice ${newInv.id} generated successfully!`);
  };

  // --- LOG PAYMENT RECEIPT HANDLER ---
  const handleSaveReceipt = (data: { client: string; amount: number; method: Receipt['method']; refNo: string }) => {
    const newRcp: Receipt = {
      id: `RCP-${Math.floor(700 + Math.random() * 300)}`,
      client: data.client,
      date: new Date().toISOString().split('T')[0],
      amount: data.amount,
      method: data.method,
      refNo: data.refNo,
      status: 'Verified',
    };

    setReceipts([newRcp, ...receipts]);
    saveDocument('receipts', newRcp.id, newRcp);

    setCustomers(
      customers.map((c) => {
        if (c.name === data.client) {
          const updatedC = { ...c, balance: Math.max(0, c.balance - data.amount) };
          saveDocument('customers', c.id, updatedC);
          return updatedC;
        }
        return c;
      })
    );

    addAILog(
      'Billing AI Agent',
      'low',
      `Payment receipt ${newRcp.id} logged for ${data.client} (${formatPKR(data.amount)} via ${data.method}, Ref: ${data.refNo}). Customer balance updated.`
    );
  };

  // --- VENDOR CRUD HANDLERS ---
  const handleSaveVendor = (vendorData: Partial<Vendor>, isEdit: boolean) => {
    if (isEdit) {
      const updatedV = { ...vendors.find((v) => v.id === vendorData.id), ...vendorData } as Vendor;
      setVendors(vendors.map((v) => (v.id === vendorData.id ? updatedV : v)));
      saveDocument('vendors', updatedV.id, updatedV);
      addAILog('Vendors AI', 'medium', `Vendor details updated for [${vendorData.name}] (${vendorData.id}).`);
    } else {
      const newV = vendorData as Vendor;
      setVendors([...vendors, newV]);
      saveDocument('vendors', newV.id, newV);
      addAILog('Vendors AI', 'low', `New Vendor registered: [${newV.name}] with balance ${formatPKR(newV.balance)}.`);
    }
  };

  const handleRemoveVendor = (vId: string, vName: string) => {
    if (confirm(`Are you sure you want to remove vendor "${vName}"?`)) {
      setVendors(vendors.filter((v) => v.id !== vId));
      removeDocument('vendors', vId);
      addAILog('Vendors AI', 'high', `Vendor [${vName}] (${vId}) deleted from supplier database.`);
    }
  };

  // --- WAREHOUSE CRUD HANDLERS ---
  const handleSaveWarehouse = (itemData: Partial<Medicine>, isEdit: boolean) => {
    if (isEdit) {
      const updatedM = { ...warehouse.find((w) => w.code === itemData.code), ...itemData } as Medicine;
      setWarehouse(warehouse.map((w) => (w.code === itemData.code ? updatedM : w)));
      saveDocument('medicines', updatedM.code, updatedM);
      addAILog('Warehouse AI', 'medium', `Warehouse medicine item updated: [${itemData.name}] (${itemData.code}). Stock: ${itemData.stock}.`);
    } else {
      const newM = itemData as Medicine;
      setWarehouse([...warehouse, newM]);
      saveDocument('medicines', newM.code, newM);
      addAILog('Warehouse AI', 'low', `New medicine batch registered: [${newM.name}] (${newM.code}). Batch: ${newM.batch}.`);
    }
  };

  const handleRemoveWarehouse = (code: string, name: string) => {
    if (confirm(`Are you sure you want to remove medicine "${name}"?`)) {
      setWarehouse(warehouse.filter((w) => w.code !== code));
      removeDocument('medicines', code);
      addAILog('Warehouse AI', 'critical', `Warehouse item [${name}] (${code}) permanently removed from stock inventory.`);
    }
  };

  // --- HR CRUD HANDLERS ---
  const handleSaveEmployee = (empData: Partial<Employee>, isEdit: boolean) => {
    if (isEdit) {
      const existing = employees.find((e) => e.id === empData.id);
      const updatedE = { ...existing, ...empData } as Employee;
      setEmployees(employees.map((e) => (e.id === empData.id ? updatedE : e)));
      saveDocument('employees', updatedE.id, updatedE);

      // Create a historical SalaryRecord entry for audit trail
      const taxRes = calculatePakistanTax(
        updatedE.salary,
        updatedE.overtimePkr || 0,
        updatedE.holidayPayPkr || 0,
        updatedE.bonusPkr || 0,
        updatedE.customDeductionPkr || 0
      );

      const isManualAdj =
        (updatedE.overtimePkr || 0) > 0 ||
        (updatedE.holidayPayPkr || 0) > 0 ||
        (updatedE.bonusPkr || 0) > 0 ||
        (updatedE.customDeductionPkr || 0) > 0;

      const newSalaryRec: SalaryRecord = {
        id: `SAL-${Date.now().toString().slice(-6)}`,
        employeeId: updatedE.id,
        employeeName: updatedE.name,
        payPeriod: 'July 2026',
        date: new Date().toISOString().split('T')[0],
        baseSalary: updatedE.salary,
        overtimePkr: updatedE.overtimePkr || 0,
        holidayPayPkr: updatedE.holidayPayPkr || 0,
        bonusPkr: updatedE.bonusPkr || 0,
        customDeductionPkr: updatedE.customDeductionPkr || 0,
        grossSalary: taxRes.totalGrossMonthly,
        taxDeduction: taxRes.monthlyTax,
        eobiDeduction: 1000,
        pfDeduction: Math.round(updatedE.salary * 0.01),
        totalDeductions: taxRes.monthlyTax + 1000 + Math.round(updatedE.salary * 0.01) + (updatedE.customDeductionPkr || 0),
        netSalary: taxRes.netSalary,
        salaryNotes: updatedE.salaryNotes || 'HR Salary Slip Adjustment',
        isManualAdjustment: isManualAdj,
      };

      setSalaryRecords((prev) => [newSalaryRec, ...prev]);
      saveDocument('salary_records', newSalaryRec.id, newSalaryRec);

      // Check Budget Cap Threshold (PKR 300,000)
      if (taxRes.netSalary > 300000) {
        addAILog(
          'Payroll Budget AI Guardian',
          'critical',
          `🚨 CRITICAL BUDGET CAP VIOLATION: Net salary slip adjustment for ${updatedE.name} (${updatedE.role}) produced a Net Payout of ${formatPKR(taxRes.netSalary)}, exceeding company approved budget cap of ${formatPKR(300000)}. Senior HR Director & Financial Audit clearance required.`
        );
      } else {
        addAILog(
          'HR AI Agent',
          'medium',
          `Employee record & salary slip updated for [${updatedE.name}] (${updatedE.id}). Net Payout: ${formatPKR(taxRes.netSalary)}.`
        );
      }
    } else {
      const newE = empData as Employee;
      setEmployees([...employees, newE]);
      saveDocument('employees', newE.id, newE);
      addAILog('HR AI Agent', 'low', `New employee onboarded: [${newE.name}] (${newE.role}). IBAN: ${newE.iban}.`);
    }
  };

  const handleRemoveEmployee = (empId: string, name: string) => {
    if (confirm(`Are you sure you want to remove employee "${name}"?`)) {
      setEmployees(employees.filter((e) => e.id !== empId));
      removeDocument('employees', empId);
      addAILog('HR AI', 'high', `Employee record [${name}] (${empId}) terminated/removed from HR database.`);
    }
  };

  // --- ATTENDANCE HANDLERS ---
  const handlePunchIn = (record: AttendanceRecord) => {
    setAttendanceRecords((prev) => [record, ...prev]);
    saveDocument('attendance_records', record.id, record);
  };

  const handlePunchOut = (recordId: string, punchOutTime: string, overtimeHrs: number) => {
    setAttendanceRecords((prev) =>
      prev.map((r) => {
        if (r.id === recordId) {
          const updated = {
            ...r,
            punchOut: punchOutTime,
            overtimeHours: Math.max(r.overtimeHours || 0, overtimeHrs),
          };
          saveDocument('attendance_records', updated.id, updated);
          return updated;
        }
        return r;
      })
    );
  };

  const handleUpdateAttendanceRecord = (updatedRecord: AttendanceRecord) => {
    setAttendanceRecords((prev) =>
      prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r))
    );
    saveDocument('attendance_records', updatedRecord.id, updatedRecord);
  };

  const handleDeleteAttendanceRecord = (recordId: string) => {
    setAttendanceRecords((prev) => prev.filter((r) => r.id !== recordId));
    removeDocument('attendance_records', recordId);
  };

  // --- CSV EXPORTER HELPER ---
  const downloadCSV = (filename: string, rows: string[][]) => {
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered queries
  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter(
      (o) => o.id.toLowerCase().includes(q) || o.client.toLowerCase().includes(q) || o.status.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const filteredInvoices = useMemo(() => {
    if (!searchQuery.trim()) return invoices;
    const q = searchQuery.toLowerCase();
    return invoices.filter(
      (i) => i.id.toLowerCase().includes(q) || i.client.toLowerCase().includes(q) || i.status.toLowerCase().includes(q)
    );
  }, [invoices, searchQuery]);

  const filteredWarehouse = useMemo(() => {
    if (!searchQuery.trim()) return warehouse;
    const q = searchQuery.toLowerCase();
    return warehouse.filter(
      (w) => w.name.toLowerCase().includes(q) || w.code.toLowerCase().includes(q) || w.batch.toLowerCase().includes(q)
    );
  }, [warehouse, searchQuery]);

  const filteredEmployees = useMemo(() => {
    if (!searchQuery.trim()) return employees;
    const q = searchQuery.toLowerCase();
    return employees.filter(
      (e) => e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q) || e.id.toLowerCase().includes(q)
    );
  }, [employees, searchQuery]);

  const filteredVendors = useMemo(() => {
    if (!searchQuery.trim()) return vendors;
    const q = searchQuery.toLowerCase();
    return vendors.filter(
      (v) => v.name.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)
    );
  }, [vendors, searchQuery]);

  // =========================================================================
  // RENDER LOGIN SCREEN IF NOT AUTHENTICATED
  // =========================================================================
  if (!user) {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col lg:flex-row font-['Inter',sans-serif]">
        {/* Left Side: Branding */}
        <div className="lg:w-1/2 p-8 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-900 relative">
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/30">
                <i className="fa-solid fa-pills text-2xl"></i>
              </div>
              <div>
                <span className="text-2xl font-black text-white">
                  PharmaCorp <span className="text-indigo-400 font-light">ERP</span>
                </span>
                <span className="block text-[10px] text-indigo-300 font-bold uppercase tracking-widest">
                  Enterprise B2B Wholesale Platform
                </span>
              </div>
            </div>

            <h1 className="text-3xl lg:text-5xl font-black text-white mb-6 leading-tight">
              Wholesale Pharma & <br />
              <span className="text-indigo-400">AI Security Supervisor</span>
            </h1>

            <p className="text-slate-300 text-sm leading-relaxed max-w-lg mb-8">
              Automated order booking, separate sales dispatch, billing receipts, FBR tax invoicing, Pakistan HR/Payroll tax slips, and live AI security feed.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
                <i className="fa-solid fa-shield-halved text-indigo-400 text-lg mb-2"></i>
                <h3 className="font-bold text-xs text-white">AI Security Feed</h3>
                <p className="text-[11px] text-slate-400 mt-1">Every action monitored and logged live.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
                <i className="fa-solid fa-file-invoice-dollar text-indigo-400 text-lg mb-2"></i>
                <h3 className="font-bold text-xs text-white">FBR Tax Invoicing</h3>
                <p className="text-[11px] text-slate-400 mt-1">18% GST commercial tax calculation.</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 text-xs text-slate-500">
            &copy; 2026 PharmaCorp Enterprise Systems Pakistan.
          </div>
        </div>

        {/* Right Side: Login Form with Named AI Agent Login & Safe MFA */}
        <div className="lg:w-1/2 p-6 lg:p-12 flex items-center justify-center bg-slate-950 relative">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl space-y-6">
            <div className="text-center">
              <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-[10px] uppercase tracking-widest font-mono font-bold px-3 py-1 rounded-full inline-block mb-2">
                <i className="fa-solid fa-lock mr-1"></i> Zero-Trust Safe Auth Active
              </span>
              <h2 className="text-2xl font-black text-white">Portal Sign In</h2>
              <p className="text-xs text-slate-400 mt-1">
                Choose Standard Corporate Login or Authenticate as a Named AI Agent.
              </p>
            </div>

            {/* Login Type Selector Tabs */}
            <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setLoginTab('standard')}
                className={`py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  loginTab === 'standard'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-user-shield"></i>
                <span>Employee Login</span>
              </button>

              <button
                type="button"
                onClick={() => setLoginTab('ai-agent')}
                className={`py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  loginTab === 'ai-agent'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <i className="fa-solid fa-robot"></i>
                <span>Log In as AI Agent</span>
              </button>
            </div>

            {/* STANDARD EMPLOYEE LOGIN TAB */}
            {loginTab === 'standard' && (
              <div className="space-y-5">
                {/* Quick Fill Test Accounts */}
                <div>
                  <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    Quick-Fill Corporate Role Credentials
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {testRoles.map((r, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickFill(r.email, r.pass)}
                        className="p-2 bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/80 rounded-lg text-left transition-all text-xs cursor-pointer group"
                      >
                        <div className="font-bold text-slate-200 group-hover:text-white truncate">{r.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{r.email.split('@')[0]}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@pharmacorp.local"
                      className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl p-3 pr-10 focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200"
                      >
                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Safe MFA Checkbox Toggle */}
                  <div className="flex items-center justify-between p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
                    <div className="flex items-center space-x-2">
                      <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                      <span className="text-slate-300 font-bold">Mandatory Safe MFA 2FA Passcode</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={requireMFA}
                      onChange={(e) => setRequireMFA(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                    />
                  </div>

                  {loginError && (
                    <div className="p-3 bg-rose-950 border border-rose-800 rounded-xl text-rose-300 text-xs">
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoadingAuth}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center space-x-2"
                  >
                    <i className="fa-solid fa-arrow-right-to-bracket"></i>
                    <span>{isLoadingAuth ? 'Authenticating...' : 'Sign In to Corporate Portal'}</span>
                  </button>
                </form>
              </div>
            )}

            {/* NAMED AI AGENT PERSONA LOGIN TAB */}
            {loginTab === 'ai-agent' && (
              <div className="space-y-3">
                <div className="text-xs text-slate-400 border-b border-slate-800 pb-2">
                  Select an autonomous Named AI Agent persona to sign in directly with specialized supervisory permissions:
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {namedAIAgents.map((agent) => (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => handleSelectAIAgentLogin(agent)}
                      className="w-full p-3.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500 rounded-2xl text-left transition-all cursor-pointer group flex items-start space-x-3"
                    >
                      <div className={`p-2.5 bg-gradient-to-br ${agent.color} rounded-xl text-white shadow-md text-base`}>
                        <i className={`fa-solid ${agent.icon}`}></i>
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-xs group-hover:text-indigo-300">
                            {agent.name}
                          </span>
                          <span className="text-[9px] bg-slate-950 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded font-mono font-bold">
                            {agent.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                          {agent.desc}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Safe MFA Toggle for AI Agent */}
                <div className="flex items-center justify-between p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
                  <div className="flex items-center space-x-2">
                    <i className="fa-solid fa-shield-cat text-indigo-400"></i>
                    <span className="text-slate-300 font-bold">Enforce Safe MFA Verification Step</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={requireMFA}
                    onChange={(e) => setRequireMFA(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* SAFE LOGIN MULTI-FACTOR AUTHENTICATION (MFA) OVERLAY MODAL */}
          {showMFAModal && pendingSession && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl max-w-md w-full shadow-2xl space-y-6 text-white">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-indigo-600/20 text-indigo-400 border border-indigo-500/40 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                    <i className="fa-solid fa-shield-halved"></i>
                  </div>
                  <h3 className="text-xl font-black">Safe Login MFA Verification</h3>
                  <p className="text-xs text-slate-400">
                    A 6-digit verification code was generated for <strong>{pendingSession.name}</strong> ({pendingSession.email}).
                  </p>
                </div>

                {/* Security Metrics Box */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>IP Reputation Check:</span>
                    <span className="text-emerald-400 font-bold">182.176.12.90 (Safe)</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Session Encryption:</span>
                    <span className="text-indigo-400 font-bold">TLS 1.3 256-Bit SSL</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Role / Persona:</span>
                    <span className="text-amber-400 font-bold">{pendingSession.role}</span>
                  </div>
                </div>

                <form onSubmit={handleVerifyMFA} className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-bold text-slate-300">Enter 6-Digit Safe OTP Code</label>
                      <button
                        type="button"
                        onClick={() => setMfaCode('639102')}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                      >
                        Auto-Fill Code: 639102
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="639102"
                      className="w-full bg-slate-800 border border-slate-700 text-center tracking-[1em] text-xl font-mono font-bold text-emerald-400 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {mfaError && (
                    <div className="p-3 bg-rose-950 border border-rose-800 rounded-xl text-rose-300 text-xs">
                      {mfaError}
                    </div>
                  )}

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowMFAModal(false)}
                      className="w-1/3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs py-3 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="w-2/3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-emerald-600/30 transition-all cursor-pointer flex items-center justify-center space-x-2"
                    >
                      <i className="fa-solid fa-lock-open"></i>
                      <span>Verify & Enter System</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER MAIN APPLICATION DASHBOARD (AUTHENTICATED)
  // =========================================================================
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 text-slate-800 font-['Inter',sans-serif]">
      {/* Sidebar */}
      <Sidebar
        user={user}
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
        <Navbar
          user={user}
          activeModule={activeModule}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenAIModal={() => setShowAIModal(true)}
          aiAlertsCount={aiAlerts.length}
          onOpenBackupModal={() => setIsBackupModalOpen(true)}
          backupHistoryCount={backupHistory.length}
        />

        {/* Automated AI Toast Notification Alert Overlay */}
        <AIToastContainer
          toasts={toasts}
          onDismiss={handleDismissToast}
          onViewSecurityFeed={() => setActiveModule('ai-supervision')}
        />

        {/* Dynamic Body Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {/* RBAC Policy Access Guard */}
          {user &&
            user.allowedModules &&
            user.allowedModules.length > 0 &&
            !user.allowedModules.includes(activeModule) && (
              <div className="bg-white p-8 rounded-3xl border border-rose-200 shadow-xl max-w-2xl mx-auto my-12 text-center space-y-4">
                <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto text-3xl">
                  <i className="fa-solid fa-user-lock"></i>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">Access Restricted by Role Policy</h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                  Your corporate account role <strong className="text-indigo-600 font-bold">[{user.role}]</strong> in department <strong className="text-indigo-600 font-bold">[{user.department}]</strong> is not authorized to access the <strong className="uppercase text-slate-900 font-bold">{activeModule}</strong> workspace.
                </p>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] text-slate-500 font-mono">
                  Superadmin & Administrator permissions are required to access AI Security Feed, Cyber Shield, and Financial Reports.
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setActiveModule('dashboard')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md cursor-pointer transition-all"
                  >
                    Return to Authorized Dashboard
                  </button>
                </div>
              </div>
            )}
          {/* DASHBOARD MODULE */}
          {activeModule === 'dashboard' && (
            <div className="space-y-6">
              {/* Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase">Monthly Sales Revenue</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2">
                    {formatPKR(invoices.reduce((a, b) => a + b.total, 0))}
                  </h3>
                  <p className="text-xs text-emerald-600 mt-1 font-bold">+14.2% from last month</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase">Booked Purchase Orders</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2">{orders.length} Active</h3>
                  <p className="text-xs text-indigo-600 mt-1 font-bold">Monitored by Sales AI</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase">Pending AR Receivables</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2">
                    {formatPKR(customers.reduce((a, b) => a + b.balance, 0))}
                  </h3>
                  <p className="text-xs text-amber-600 mt-1 font-bold">Ledger Balance</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <span className="text-xs font-bold text-slate-400 uppercase">AI Security Status</span>
                  <h3 className="text-2xl font-black text-emerald-600 mt-2">ACTIVE</h3>
                  <p className="text-xs text-slate-500 mt-1">{aiAlerts.length} Events Logged</p>
                </div>
              </div>

              {/* Predictive AI Stock Replenishment Analytics Section */}
              <PredictiveAnalyticsSection
                warehouse={warehouse}
                orders={orders}
                addAILog={addAILog}
                onNavigateWarehouse={() => setActiveModule('warehouse')}
              />

              {/* Recharts Top 5 Most Sold Medicines Stock Level Trends Chart */}
              <TopMedicinesStockChart warehouse={warehouse} orders={orders} />

              {/* Order Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                  <h3 className="font-bold text-slate-900">Recent Purchase Orders</h3>
                  <button
                    onClick={() => setActiveModule('sales')}
                    className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                  >
                    View Sales Monitor &rarr;
                  </button>
                </div>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 uppercase border-b border-slate-200">
                      <th className="py-3 px-6 font-bold">Order ID</th>
                      <th className="py-3 px-6 font-bold">Client</th>
                      <th className="py-3 px-6 font-bold">Date</th>
                      <th className="py-3 px-6 font-bold">Total (PKR)</th>
                      <th className="py-3 px-6 font-bold">Status</th>
                      <th className="py-3 px-6 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-6 font-bold text-indigo-600">{o.id}</td>
                        <td className="py-3.5 px-6 font-semibold text-slate-800">{o.client}</td>
                        <td className="py-3.5 px-6 text-slate-500">{o.date}</td>
                        <td className="py-3.5 px-6 font-bold text-slate-900">{formatPKR(o.total)}</td>
                        <td className="py-3.5 px-6">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {o.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          <button
                            onClick={() => setPreviewOrder(o)}
                            className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-[11px] font-bold border border-indigo-200 cursor-pointer hover:bg-indigo-100"
                          >
                            <i className="fa-solid fa-file-pdf mr-1"></i> Order PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDER BOOKING MODULE */}
          {activeModule === 'booking' && (
            <OrderBookingView
              customers={customers}
              warehouse={warehouse}
              onBookOrder={handleMultiItemBookOrder}
              addAILog={addAILog}
              setPreviewOrder={setPreviewOrder}
              recentOrders={orders.filter((o) => o.type === 'Booking')}
            />
          )}

          {/* SALES & DISPATCH MODULE */}
          {(activeModule === 'sales' || activeModule === 'dispatch') && (
            <DispatchView
              orders={orders}
              setOrders={setOrders}
              addAILog={addAILog}
              setPreviewOrder={setPreviewOrder}
              onGenerateInvoice={handleGenerateInvoice}
              vehicles={fleetVehicles}
              drivers={fleetDrivers}
              routes={fleetRoutes}
            />
          )}

          {/* EXPRESS FLEET & DELIVERY NETWORK MODULE */}
          {activeModule === 'express-fleet' && (
            <ExpressFleetView
              vehicles={fleetVehicles}
              setVehicles={setFleetVehicles}
              routes={fleetRoutes}
              setRoutes={setFleetRoutes}
              drivers={fleetDrivers}
              setDrivers={setFleetDrivers}
              addAILog={addAILog}
            />
          )}

          {/* BILLING CONSOLE MODULE */}
          {activeModule === 'billing' && (
            <BillingConsoleView
              receipts={receipts}
              setReceipts={setReceipts}
              customers={customers}
              addAILog={addAILog}
              onOpenLogReceiptModal={() => setShowReceiptModal(true)}
            />
          )}

          {/* TAX INVOICING MODULE */}
          {activeModule === 'invoicing' && (
            <TaxInvoicingView
              invoices={invoices}
              setInvoices={setInvoices}
              customers={customers}
              setPreviewInvoice={setPreviewInvoice}
              addAILog={addAILog}
            />
          )}

          {/* CUSTOMERS & LEDGER MODULE */}
          {activeModule === 'customers' && (
            <CustomersLedgerView
              customers={customers}
              setCustomers={setCustomers}
              addAILog={addAILog}
            />
          )}

          {/* VENDORS & AP/AR MODULE */}
          {activeModule === 'vendors' && (
            <VendorsView
              vendors={vendors}
              setVendors={setVendors}
              addAILog={addAILog}
              onOpenVendorModal={(vendorToEdit) => {
                setVendorToEdit(vendorToEdit || null);
                setShowVendorModal(true);
              }}
            />
          )}

          {/* WAREHOUSE MODULE */}
          {activeModule === 'warehouse' && (
            <WarehouseView
              warehouse={warehouse}
              setWarehouse={setWarehouse}
              addAILog={addAILog}
              onOpenWarehouseModal={(itemToEdit) => {
                setItemToEdit(itemToEdit || null);
                setShowWarehouseModal(true);
              }}
            />
          )}

          {/* EXPIRY & QUARANTINE MODULE */}
          {activeModule === 'expiry' && (
            <ExpiryQuarantineView
              warehouse={warehouse}
              setWarehouse={setWarehouse}
              addAILog={addAILog}
            />
          )}

          {/* POS DIRECT SALE MODULE */}
          {activeModule === 'pos' && (
            <PosCounterView
              warehouse={warehouse}
              setWarehouse={setWarehouse}
              orders={orders}
              setOrders={setOrders}
              addAILog={addAILog}
            />
          )}

          {/* HR MODULE */}
          {activeModule === 'hr' && (
            <div className="space-y-6">
              {/* Quick HR / Payroll / FER Sub-Nav Banner */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
                    <i className="fa-solid fa-id-badge text-lg"></i>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-white">HR, Payroll & FER Suite</h4>
                    <p className="text-[11px] text-slate-400">
                      Manage employee banking, monthly FBR tax payroll, and FER expense reports.
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <button
                    onClick={() => setActiveModule('hr')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <i className="fa-solid fa-id-card"></i>
                    <span>HR Directory</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('attendance')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-calendar-check text-amber-400"></i>
                    <span>Attendance</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('payroll')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-money-check-dollar text-emerald-400"></i>
                    <span>Payroll Slips</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('reports')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-chart-column text-amber-400"></i>
                    <span>FER Reports</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">HR Directory & Mandatory Banking Information</h3>
                    <p className="text-xs text-slate-500">Employee records, CNIC & banking IBAN details monitored by HR AI Agent.</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setShowSalaryHistoryModal(true)}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer transition-all flex items-center space-x-2"
                    >
                      <i className="fa-solid fa-clock-rotate-left text-amber-400"></i>
                      <span>View Salary History Ledger</span>
                    </button>
                    <button
                      onClick={() => {
                        setEmpToEdit(null);
                        setShowHrModal(true);
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer transition-all flex items-center space-x-2"
                    >
                      <i className="fa-solid fa-plus"></i>
                      <span>Register New Employee</span>
                    </button>
                  </div>
                </div>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 uppercase border-b border-slate-200">
                      <th className="py-3 px-6 font-bold">EMP ID</th>
                      <th className="py-3 px-6 font-bold">Employee Name</th>
                      <th className="py-3 px-6 font-bold">Designation</th>
                      <th className="py-3 px-6 font-bold">Bank & IBAN</th>
                      <th className="py-3 px-6 font-bold">Monthly Salary (PKR)</th>
                      <th className="py-3 px-6 font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEmployees.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-6 font-bold text-indigo-600">{e.id}</td>
                        <td className="py-3.5 px-6 font-bold text-slate-900">{e.name}</td>
                        <td className="py-3.5 px-6 text-slate-500">{e.role}</td>
                        <td className="py-3.5 px-6 font-mono text-slate-600">
                          <div>{e.bankName}</div>
                          <div className="text-[10px] text-slate-400">{e.iban}</div>
                        </td>
                        <td className="py-3.5 px-6 font-bold text-slate-900">{formatPKR(e.salary)}</td>
                        <td className="py-3.5 px-6 space-x-2">
                          <button
                            onClick={() => {
                              setEmpToEdit(e);
                              setShowHrModal(true);
                            }}
                            className="p-1.5 bg-slate-100 hover:bg-indigo-50 text-indigo-600 rounded-lg cursor-pointer transition-colors"
                            title="Edit Employee"
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button
                            onClick={() => handleRemoveEmployee(e.id, e.name)}
                            className="p-1.5 bg-slate-100 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer transition-colors"
                            title="Remove Employee"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ATTENDANCE MODULE */}
          {activeModule === 'attendance' && (
            <AttendanceSection
              employees={employees}
              attendanceRecords={attendanceRecords}
              onPunchIn={handlePunchIn}
              onPunchOut={handlePunchOut}
              onUpdateRecord={handleUpdateAttendanceRecord}
              onDeleteRecord={handleDeleteAttendanceRecord}
              onLogAIAttention={addAILog}
              onDownloadCSV={(data, filename) => {
                if (data.length === 0) return;
                const headers = Object.keys(data[0]);
                const rows = data.map((obj) => headers.map((h) => String(obj[h] || '')));
                downloadCSV(filename, [headers, ...rows]);
              }}
              onNavigateModule={(mod) => setActiveModule(mod)}
            />
          )}

          {/* PAYROLL MODULE */}
          {activeModule === 'payroll' && (
            <div className="space-y-6">
              {/* Quick HR / Payroll / FER Sub-Nav Banner */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="bg-emerald-600 p-2.5 rounded-xl text-white">
                    <i className="fa-solid fa-money-check-dollar text-lg"></i>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-white">Payroll & FBR Income Tax Module</h4>
                    <p className="text-[11px] text-slate-400">
                      Automated income tax withholding schedules & audit trail for Pakistan FBR rules.
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <button
                    onClick={() => setActiveModule('hr')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-id-card text-indigo-400"></i>
                    <span>HR Directory</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('attendance')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-calendar-check text-amber-400"></i>
                    <span>Attendance</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('payroll')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <i className="fa-solid fa-money-check-dollar"></i>
                    <span>Payroll Slips</span>
                  </button>
                  <button
                    onClick={() => setActiveModule('reports')}
                    className="flex-1 md:flex-initial px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                  >
                    <i className="fa-solid fa-chart-column text-amber-400"></i>
                    <span>FER Reports</span>
                  </button>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Payroll & FBR Tax Salary Slips</h3>
                    <p className="text-xs text-slate-500">Pakistan Income Tax Act compliant payroll monitored by Payroll AI Agent.</p>
                  </div>
                </div>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 uppercase border-b border-slate-200">
                      <th className="py-3 px-6 font-bold">Employee Name</th>
                      <th className="py-3 px-6 font-bold">Designation</th>
                      <th className="py-3 px-6 font-bold">Gross Salary (PKR)</th>
                      <th className="py-3 px-6 font-bold">FBR Tax Withheld</th>
                      <th className="py-3 px-6 font-bold">Net Take-Home (PKR)</th>
                      <th className="py-3 px-6 font-bold">Salary Slip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredEmployees.map((e) => {
                      const tax = calculatePakistanTax(
                        e.salary,
                        e.overtimePkr,
                        e.holidayPayPkr,
                        e.bonusPkr,
                        e.customDeductionPkr
                      );
                      const hasAdditions = (e.overtimePkr || 0) + (e.holidayPayPkr || 0) + (e.bonusPkr || 0) > 0;
                      return (
                        <tr key={e.id} className="hover:bg-slate-50">
                          <td className="py-3.5 px-6 font-bold text-slate-900">{e.name}</td>
                          <td className="py-3.5 px-6 text-slate-500">{e.role}</td>
                          <td className="py-3.5 px-6 font-bold text-slate-900">
                            <div>{formatPKR(e.salary)}</div>
                            {hasAdditions && (
                              <div className="text-[10px] text-emerald-600 font-semibold">
                                +{formatPKR((e.overtimePkr || 0) + (e.holidayPayPkr || 0) + (e.bonusPkr || 0))} Additions
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-6 font-bold text-rose-600">-{formatPKR(tax.monthlyTax)}</td>
                          <td className="py-3.5 px-6 font-bold text-emerald-700">{formatPKR(tax.netSalary)}</td>
                          <td className="py-3.5 px-6">
                            <button
                              onClick={() => setPreviewSalaryEmp(e)}
                              className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-[11px] font-bold border border-indigo-200 hover:bg-indigo-100 cursor-pointer flex items-center space-x-1"
                            >
                              <i className="fa-solid fa-file-invoice-dollar"></i>
                              <span>Edit & Print Slip</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI SUPERVISION FEED MODULE */}
          {activeModule === 'ai-supervision' && (
            <AISupervisionLogView aiAlerts={aiAlerts} />
          )}

          {/* CYBER CRIME & SECURITY SHIELD MODULE */}
          {activeModule === 'cyber-security' && (
            <CyberCrimeSecurityView
              addAILog={addAILog}
              activeAgentName={user?.isAIAgent ? user.name : undefined}
            />
          )}

          {/* FINANCIAL REPORTS MODULE */}
          {activeModule === 'reports' && (
            <FinancialReportsView
              orders={orders}
              invoices={invoices}
              customers={customers}
              vendors={vendors}
              warehouse={warehouse}
              employees={employees}
              receipts={receipts}
              salaryRecords={salaryRecords}
              onDownloadCSV={downloadCSV}
            />
          )}
        </div>
      </main>

      {/* ================= ALL MODALS ================= */}
      <AIModal isOpen={showAIModal} alerts={aiAlerts} onClose={() => setShowAIModal(false)} />

      <OrderPdfModal order={previewOrder} onClose={() => setPreviewOrder(null)} />

      <InvoicePdfModal invoice={previewInvoice} onClose={() => setPreviewInvoice(null)} />

      <SalaryModal
        employee={previewSalaryEmp}
        onClose={() => setPreviewSalaryEmp(null)}
        onSaveEmployee={(empData, isEdit) => {
          handleSaveEmployee(empData, isEdit);
          if (previewSalaryEmp) {
            setPreviewSalaryEmp((prev) => (prev ? ({ ...prev, ...empData } as Employee) : null));
          }
        }}
        onLogAIAttention={addAILog}
      />

      <SalaryHistoryModal
        isOpen={showSalaryHistoryModal}
        onClose={() => setShowSalaryHistoryModal(false)}
        salaryRecords={salaryRecords}
        employees={employees}
        onViewSlip={(rec) => {
          const emp = employees.find((e) => e.id === rec.employeeId);
          if (emp) {
            setPreviewSalaryEmp(emp);
            setShowSalaryHistoryModal(false);
          }
        }}
        onAddHistoricalRecord={(newRec) => {
          setSalaryRecords((prev) => [newRec, ...prev]);
          saveDocument('salary_records', newRec.id, newRec);
          addAILog(
            'HR AI Agent',
            'medium',
            `Historical salary slip imported for ${newRec.employeeName} (${newRec.payPeriod}, Net: ${formatPKR(newRec.netSalary)}).`
          );
        }}
        onDownloadCSV={downloadCSV}
      />

      <VendorModal
        isOpen={showVendorModal}
        vendorToEdit={vendorToEdit}
        onClose={() => setShowVendorModal(false)}
        onSave={handleSaveVendor}
      />

      <WarehouseModal
        isOpen={showWarehouseModal}
        itemToEdit={itemToEdit}
        onClose={() => setShowWarehouseModal(false)}
        onSave={handleSaveWarehouse}
      />

      <HrModal
        isOpen={showHrModal}
        employeeToEdit={empToEdit}
        onClose={() => setShowHrModal(false)}
        onSave={handleSaveEmployee}
      />

      <ReceiptModal
        isOpen={showReceiptModal}
        customers={customers}
        onClose={() => setShowReceiptModal(false)}
        onSave={handleSaveReceipt}
      />

      <DatabaseBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        cronEnabled={cronEnabled}
        setCronEnabled={setCronEnabled}
        cronIntervalSeconds={cronIntervalSeconds}
        setCronIntervalSeconds={setCronIntervalSeconds}
        countdown={backupCountdown}
        backupHistory={backupHistory}
        onTriggerBackupNow={performBackupSnapshot}
        onRestoreBackup={handleRestoreBackup}
        onClearHistory={() => setBackupHistory([])}
        eodEnabled={eodBackupEnabled}
        setEodEnabled={setEodBackupEnabled}
        eomEnabled={eomBackupEnabled}
        setEomEnabled={setEomBackupEnabled}
        eoyEnabled={eoyBackupEnabled}
        setEoyEnabled={setEoyBackupEnabled}
        lastEodTime={lastEodTime}
        lastEomTime={lastEomTime}
        lastEoyTime={lastEoyTime}
      />
    </div>
  );
}
