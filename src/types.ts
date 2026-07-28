export interface Order {
  id: string;
  client: string;
  date: string;
  total: number;
  status: 'Dispatched' | 'Processing' | 'Delivered' | 'Cancelled';
  type: 'Booking' | 'Direct';
  items?: string;
  dispatchTemp?: number;
  driver?: string;
  dispatchStatus?: 'Processing' | 'In Transit' | 'Delivered' | 'On Hold';
  gpsLocation?: string;
  aiRiskNote?: string;
}

export interface Customer {
  id: string;
  name: string;
  territory: string;
  creditLimit: number;
  balance: number;
  status: 'Active' | 'Hold';
  ntn?: string;
  strn?: string;
  rating?: 'A+ Prime' | 'B Trusted' | 'C Watchlist';
  aging0_30?: number;
  aging31_60?: number;
  aging60_plus?: number;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  balance: number;
  status: 'Active' | 'Pending';
  ntn?: string;
  contact?: string;
  drapLicense?: string;
  leadTimeDays?: number;
  qualityScore?: number;
  aiRisk?: 'Low Risk' | 'Medium Risk' | 'High Price Volatility';
}

export interface Medicine {
  code: string;
  name: string;
  batch: string;
  expiry: string;
  stock: number;
  threshold: number;
  price: number;
  formula?: string;
  location?: string;
  tempStorage?: '2°C - 8°C Cold Chain' | '15°C - 25°C Ambient';
  gtinBarcode?: string;
  discountRate?: number;
  quarantined?: boolean;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  bankName: string;
  iban: string;
  salary: number; // In PKR
  status: 'Active' | 'Leave';
  cnic?: string;
  overtimePkr?: number;
  holidayPayPkr?: number;
  bonusPkr?: number;
  customDeductionPkr?: number;
  salaryNotes?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // e.g. "2026-07-28"
  punchIn: string; // e.g. "08:55 AM"
  punchOut?: string; // e.g. "05:15 PM"
  status: 'Present' | 'Late' | 'On Leave' | 'Absent' | 'Half Day';
  overtimeHours?: number;
  location: string;
  verifiedByAI: boolean;
  notes?: string;
}

export interface SalaryRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  payPeriod: string; // e.g. "July 2026", "June 2026", "May 2026"
  date: string; // e.g. "2026-07-31"
  baseSalary: number;
  overtimePkr: number;
  holidayPayPkr: number;
  bonusPkr: number;
  customDeductionPkr: number;
  grossSalary: number;
  taxDeduction: number;
  eobiDeduction: number;
  pfDeduction: number;
  totalDeductions: number;
  netSalary: number;
  salaryNotes?: string;
  isManualAdjustment: boolean;
}

export interface Invoice {
  id: string;
  client: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'Paid' | 'Unpaid' | 'Overdue';
  fbrRef?: string;
  taxRatePercent?: number;
  strn?: string;
}

export interface Receipt {
  id: string;
  client: string;
  date: string;
  amount: number;
  method: 'Bank Transfer' | 'Cheque' | 'Cash' | 'Online PKR';
  refNo: string;
  status: 'Verified' | 'Pending';
  category?: 'Client Collection' | 'Vendor AP Settlement' | 'Logistics & Fuel' | 'Utilities & Rent' | 'Operating Expense' | 'Tax Clearance';
  aiConfidence?: number;
}

export interface AIAlert {
  id: string;
  agent: string;
  time: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  msg: string;
}

export interface UserSession {
  email: string;
  name: string;
  role: string;
  department: string;
  allowedModules: string[];
  isAIAgent?: boolean;
  agentAvatar?: string;
  mfaVerified?: boolean;
  loginIp?: string;
  loginTime?: string;
}

export interface VehicleMaintenanceLog {
  id: string;
  vehicleId: string;
  serviceDate: string;
  type: 'Oil & Filter' | 'Freezer Unit Calibration' | 'Tire Replacement' | 'Brake System' | 'Major Engine Overhaul' | 'Accident Repair';
  description: string;
  cost: number;
  odometerKm: number;
  workshopVendor: string;
  majorChangesNotes?: string;
}

export interface FleetVehicle {
  id: string;
  plateNo: string;
  model: string;
  type: 'Cold-Chain Freezer Van' | 'Reefer Truck (10-Ton)' | 'Thermo Container Van' | 'Express Delivery Scooter';
  chassisNo: string;
  capacityKg: number;
  tempControlled: boolean;
  minTempC?: number;
  maxTempC?: number;
  status: 'Active / On Route' | 'Available in Depot' | 'Under Maintenance' | 'Decommissioned';
  assignedDriverId?: string;
  fuelType: 'Diesel' | 'Petrol' | 'EV Hybrid';
  currentOdometerKm: number;
  maintenanceLogs?: VehicleMaintenanceLog[];
}

export interface FleetRoute {
  id: string;
  routeCode: string;
  originHub: string;
  destinationDistricts: string;
  distanceKm: number;
  estimatedHours: number;
  tollExpensePkr: number;
  status: 'Active' | 'Blocked / Weather Alert' | 'Under Repair';
  assignedVehicleId?: string;
  notes?: string;
}

export interface FleetDriver {
  id: string;
  name: string;
  cnic: string;
  phone: string;
  licenseNo: string;
  licenseCategory: 'LTV (Light Trans Vehicle)' | 'HTV (Heavy Trans Vehicle)' | 'Motorcycle / Scooter';
  licenseExpiry: string;
  status: 'Active Duty' | 'On Route' | 'On Leave' | 'Suspended';
  assignedVehicleId?: string;
  monthlySalaryPkr: number;
  safetyScore: number; // e.g. 98%
  joinDate: string;
}

export interface CyberThreatEvent {
  id: string;
  timestamp: string;
  sourceIp: string;
  threatType: 'Brute-Force Login' | 'SQL Injection Payload' | 'Unauthorized API Access' | 'Anomalous Bulk Credit Override' | 'Data Exfiltration Attempt' | 'HMAC Tampering';
  severity: 'Low' | 'Medium' | 'High' | 'Critical Attack Blocked';
  status: 'Blocked by Cyber Sentinel AI' | 'Isolated' | 'Flagged for Review';
  details: string;
  location: string;
}
