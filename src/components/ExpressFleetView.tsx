import React, { useState } from 'react';
import { FleetVehicle, FleetRoute, FleetDriver, VehicleMaintenanceLog } from '../types';
import { formatPKR } from '../utils/format';

interface ExpressFleetViewProps {
  vehicles: FleetVehicle[];
  setVehicles: React.Dispatch<React.SetStateAction<FleetVehicle[]>>;
  routes: FleetRoute[];
  setRoutes: React.Dispatch<React.SetStateAction<FleetRoute[]>>;
  drivers: FleetDriver[];
  setDrivers: React.Dispatch<React.SetStateAction<FleetDriver[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const ExpressFleetView: React.FC<ExpressFleetViewProps> = ({
  vehicles,
  setVehicles,
  routes,
  setRoutes,
  drivers,
  setDrivers,
  addAILog,
}) => {
  const [activeTab, setActiveTab] = useState<'vehicles' | 'routes' | 'drivers' | 'maintenance'>('vehicles');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<FleetVehicle | null>(null);

  const [showRouteModal, setShowRouteModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<FleetRoute | null>(null);

  const [showDriverModal, setShowDriverModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState<FleetDriver | null>(null);

  const [showMaintModal, setShowMaintModal] = useState(false);
  const [maintVehicleId, setMaintVehicleId] = useState<string>('');

  // Form states for Vehicle
  const [vPlate, setVPlate] = useState('');
  const [vModel, setVModel] = useState('');
  const [vType, setVType] = useState<FleetVehicle['type']>('Cold-Chain Freezer Van');
  const [vChassis, setVChassis] = useState('');
  const [vCapacity, setVCapacity] = useState<number>(3000);
  const [vTempControlled, setVTempControlled] = useState(true);
  const [vMinTemp, setVMinTemp] = useState<number>(2);
  const [vMaxTemp, setVMaxTemp] = useState<number>(8);
  const [vStatus, setVStatus] = useState<FleetVehicle['status']>('Available in Depot');
  const [vDriver, setVDriver] = useState<string>('');
  const [vFuel, setVFuel] = useState<FleetVehicle['fuelType']>('Diesel');
  const [vOdometer, setVOdometer] = useState<number>(25000);

  // Form states for Route
  const [rCode, setRCode] = useState('');
  const [rOrigin, setROrigin] = useState('Central Depot Lahore');
  const [rDests, setRDests] = useState('');
  const [rDistance, setRDistance] = useState<number>(250);
  const [rHours, setRHours] = useState<number>(4);
  const [rToll, setRToll] = useState<number>(1000);
  const [rStatus, setRStatus] = useState<FleetRoute['status']>('Active');
  const [rVehicle, setRVehicle] = useState('');
  const [rNotes, setRNotes] = useState('');

  // Form states for Driver
  const [dName, setDName] = useState('');
  const [dCnic, setDCnic] = useState('');
  const [dPhone, setDPhone] = useState('');
  const [dLicNo, setDLicNo] = useState('');
  const [dLicCategory, setDLicCategory] = useState<FleetDriver['licenseCategory']>('HTV (Heavy Trans Vehicle)');
  const [dLicExpiry, setDLicExpiry] = useState('2028-12-31');
  const [dStatus, setDStatus] = useState<FleetDriver['status']>('Active Duty');
  const [dVehicle, setDVehicle] = useState('');
  const [dSalary, setDSalary] = useState<number>(65000);
  const [dSafety, setDSafety] = useState<number>(98);

  // Form states for Maintenance / Major Changes
  const [mType, setMType] = useState<VehicleMaintenanceLog['type']>('Oil & Filter');
  const [mDesc, setMDesc] = useState('');
  const [mCost, setMCost] = useState<number>(25000);
  const [mDate, setMDate] = useState(new Date().toISOString().split('T')[0]);
  const [mOdometer, setMOdometer] = useState<number>(40000);
  const [mVendor, setMVendor] = useState('Authorized Workshop Lahore');
  const [mMajorNotes, setMMajorNotes] = useState('');

  // Handlers for Vehicle
  const handleOpenAddVehicle = () => {
    setEditingVehicle(null);
    setVPlate('');
    setVModel('');
    setVType('Cold-Chain Freezer Van');
    setVChassis(`CH-${Math.floor(100000 + Math.random() * 900000)}-PK`);
    setVCapacity(3500);
    setVTempControlled(true);
    setVMinTemp(2);
    setVMaxTemp(8);
    setVStatus('Available in Depot');
    setVDriver('');
    setVFuel('Diesel');
    setVOdometer(30000);
    setShowVehicleModal(true);
  };

  const handleOpenEditVehicle = (veh: FleetVehicle) => {
    setEditingVehicle(veh);
    setVPlate(veh.plateNo);
    setVModel(veh.model);
    setVType(veh.type);
    setVChassis(veh.chassisNo);
    setVCapacity(veh.capacityKg);
    setVTempControlled(veh.tempControlled);
    setVMinTemp(veh.minTempC ?? 2);
    setVMaxTemp(veh.maxTempC ?? 8);
    setVStatus(veh.status);
    setVDriver(veh.assignedDriverId || '');
    setVFuel(veh.fuelType);
    setVOdometer(veh.currentOdometerKm);
    setShowVehicleModal(true);
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vPlate || !vModel) {
      alert('Please fill vehicle registration number and model.');
      return;
    }

    if (editingVehicle) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === editingVehicle.id
            ? {
                ...v,
                plateNo: vPlate,
                model: vModel,
                type: vType,
                chassisNo: vChassis,
                capacityKg: vCapacity,
                tempControlled: vTempControlled,
                minTempC: vTempControlled ? vMinTemp : undefined,
                maxTempC: vTempControlled ? vMaxTemp : undefined,
                status: vStatus,
                assignedDriverId: vDriver || undefined,
                fuelType: vFuel,
                currentOdometerKm: vOdometer,
              }
            : v
        )
      );
      addAILog('Express Fleet AI', 'low', `Updated vehicle profile for ${vPlate} (${vModel}).`);
    } else {
      const newVeh: FleetVehicle = {
        id: `VEH-${Math.floor(100 + Math.random() * 900)}`,
        plateNo: vPlate,
        model: vModel,
        type: vType,
        chassisNo: vChassis,
        capacityKg: vCapacity,
        tempControlled: vTempControlled,
        minTempC: vTempControlled ? vMinTemp : undefined,
        maxTempC: vTempControlled ? vMaxTemp : undefined,
        status: vStatus,
        assignedDriverId: vDriver || undefined,
        fuelType: vFuel,
        currentOdometerKm: vOdometer,
        maintenanceLogs: [],
      };
      setVehicles((prev) => [newVeh, ...prev]);
      addAILog('Express Fleet AI', 'low', `Registered new fleet vehicle ${vPlate} [${vType}].`);
    }

    setShowVehicleModal(false);
  };

  const handleDeleteVehicle = (id: string, plateNo: string) => {
    if (confirm(`Are you sure you want to remove vehicle ${plateNo} from the Express Fleet roster?`)) {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      addAILog('Express Fleet AI', 'medium', `Decommissioned & removed vehicle ${plateNo} from active fleet.`);
    }
  };

  // Handlers for Route
  const handleOpenAddRoute = () => {
    setEditingRoute(null);
    setRCode(`RT-${Math.floor(100 + Math.random() * 900)}`);
    setROrigin('Central Depot Lahore');
    setRDests('');
    setRDistance(200);
    setRHours(3.5);
    setRToll(1000);
    setRStatus('Active');
    setRVehicle('');
    setRNotes('');
    setShowRouteModal(true);
  };

  const handleOpenEditRoute = (rte: FleetRoute) => {
    setEditingRoute(rte);
    setRCode(rte.routeCode);
    setROrigin(rte.originHub);
    setRDests(rte.destinationDistricts);
    setRDistance(rte.distanceKm);
    setRHours(rte.estimatedHours);
    setRToll(rte.tollExpensePkr);
    setRStatus(rte.status);
    setRVehicle(rte.assignedVehicleId || '');
    setRNotes(rte.notes || '');
    setShowRouteModal(true);
  };

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rCode || !rDests) {
      alert('Please fill route code and destination districts.');
      return;
    }

    if (editingRoute) {
      setRoutes((prev) =>
        prev.map((r) =>
          r.id === editingRoute.id
            ? {
                ...r,
                routeCode: rCode,
                originHub: rOrigin,
                destinationDistricts: rDests,
                distanceKm: rDistance,
                estimatedHours: rHours,
                tollExpensePkr: rToll,
                status: rStatus,
                assignedVehicleId: rVehicle || undefined,
                notes: rNotes,
              }
            : r
        )
      );
      addAILog('Express Fleet AI', 'low', `Updated route parameter for ${rCode}.`);
    } else {
      const newRte: FleetRoute = {
        id: `RTE-${Math.floor(100 + Math.random() * 900)}`,
        routeCode: rCode,
        originHub: rOrigin,
        destinationDistricts: rDests,
        distanceKm: rDistance,
        estimatedHours: rHours,
        tollExpensePkr: rToll,
        status: rStatus,
        assignedVehicleId: rVehicle || undefined,
        notes: rNotes,
      };
      setRoutes((prev) => [newRte, ...prev]);
      addAILog('Express Fleet AI', 'low', `Configured new express delivery route ${rCode} (${rDests}).`);
    }

    setShowRouteModal(false);
  };

  const handleDeleteRoute = (id: string, code: string) => {
    if (confirm(`Delete delivery route ${code}?`)) {
      setRoutes((prev) => prev.filter((r) => r.id !== id));
      addAILog('Express Fleet AI', 'medium', `Deleted route ${code} from express dispatch network.`);
    }
  };

  // Handlers for Driver
  const handleOpenAddDriver = () => {
    setEditingDriver(null);
    setDName('');
    setDCnic('35202-0000000-0');
    setDPhone('+92 300 0000000');
    setDLicNo('LHR-HTV-000000');
    setDLicCategory('HTV (Heavy Trans Vehicle)');
    setDLicExpiry('2028-12-31');
    setDStatus('Active Duty');
    setDVehicle('');
    setDSalary(70000);
    setDSafety(98);
    setShowDriverModal(true);
  };

  const handleOpenEditDriver = (drv: FleetDriver) => {
    setEditingDriver(drv);
    setDName(drv.name);
    setDCnic(drv.cnic);
    setDPhone(drv.phone);
    setDLicNo(drv.licenseNo);
    setDLicCategory(drv.licenseCategory);
    setDLicExpiry(drv.licenseExpiry);
    setDStatus(drv.status);
    setDVehicle(drv.assignedVehicleId || '');
    setDSalary(drv.monthlySalaryPkr);
    setDSafety(drv.safetyScore);
    setShowDriverModal(true);
  };

  const handleSaveDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dName || !dPhone) {
      alert('Please fill driver name and mobile phone.');
      return;
    }

    if (editingDriver) {
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === editingDriver.id
            ? {
                ...d,
                name: dName,
                cnic: dCnic,
                phone: dPhone,
                licenseNo: dLicNo,
                licenseCategory: dLicCategory,
                licenseExpiry: dLicExpiry,
                status: dStatus,
                assignedVehicleId: dVehicle || undefined,
                monthlySalaryPkr: dSalary,
                safetyScore: dSafety,
              }
            : d
        )
      );
      addAILog('Express Fleet AI', 'low', `Updated driver HR profile for ${dName}.`);
    } else {
      const newDrv: FleetDriver = {
        id: `DRV-${Math.floor(100 + Math.random() * 900)}`,
        name: dName,
        cnic: dCnic,
        phone: dPhone,
        licenseNo: dLicNo,
        licenseCategory: dLicCategory,
        licenseExpiry: dLicExpiry,
        status: dStatus,
        assignedVehicleId: dVehicle || undefined,
        monthlySalaryPkr: dSalary,
        safetyScore: dSafety,
        joinDate: new Date().toISOString().split('T')[0],
      };
      setDrivers((prev) => [newDrv, ...prev]);
      addAILog('Express Fleet AI', 'low', `Enrolled new fleet driver ${dName} (${dLicCategory}).`);
    }

    setShowDriverModal(false);
  };

  const handleDeleteDriver = (id: string, name: string) => {
    if (confirm(`Remove driver ${name} from HR Express Fleet records?`)) {
      setDrivers((prev) => prev.filter((d) => d.id !== id));
      addAILog('Express Fleet AI', 'medium', `Archived and removed driver ${name}.`);
    }
  };

  // Handlers for Maintenance & Major Changes Log
  const handleOpenAddMaintenance = (vehId?: string) => {
    setMaintVehicleId(vehId || vehicles[0]?.id || '');
    setMType('Oil & Filter');
    setMDesc('Routine engine oil, air filter, and coolant refill.');
    setMCost(28000);
    setMDate(new Date().toISOString().split('T')[0]);
    setMOdometer(45000);
    setMVendor('Toyota Authorized Workshop Lahore');
    setMMajorNotes('');
    setShowMaintModal(true);
  };

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintVehicleId || !mDesc) {
      alert('Please select vehicle and enter maintenance details.');
      return;
    }

    const newLog: VehicleMaintenanceLog = {
      id: `MNT-${Math.floor(100 + Math.random() * 900)}`,
      vehicleId: maintVehicleId,
      serviceDate: mDate,
      type: mType,
      description: mDesc,
      cost: mCost,
      odometerKm: mOdometer,
      workshopVendor: mVendor,
      majorChangesNotes: mMajorNotes || undefined,
    };

    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id === maintVehicleId) {
          const updatedLogs = [newLog, ...(v.maintenanceLogs || [])];
          return {
            ...v,
            currentOdometerKm: Math.max(v.currentOdometerKm, mOdometer),
            maintenanceLogs: updatedLogs,
          };
        }
        return v;
      })
    );

    const targetVeh = vehicles.find((v) => v.id === maintVehicleId);
    addAILog(
      'Express Fleet AI',
      'medium',
      `Recorded ${mType} maintenance for vehicle ${targetVeh?.plateNo || maintVehicleId}. Cost: ${formatPKR(mCost)}.`
    );

    setShowMaintModal(false);
  };

  // Filtered lists based on search
  const filteredVehicles = vehicles.filter(
    (v) =>
      v.plateNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRoutes = routes.filter(
    (r) =>
      r.routeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.destinationDistricts.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.originHub.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredDrivers = drivers.filter(
    (d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.phone.includes(searchTerm) ||
      d.licenseNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Collect all maintenance logs across vehicles
  const allMaintenanceLogs = vehicles.flatMap((v) =>
    (v.maintenanceLogs || []).map((log) => ({
      ...log,
      vehiclePlate: v.plateNo,
      vehicleModel: v.model,
    }))
  ).sort((a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime());

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-truck-fast text-xl"></i>
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-xl">Express Fleet & Delivery Network Control</h2>
              <p className="text-xs text-slate-500">
                Manage cold-chain vehicles, routes, driver HR rosters, and major maintenance & repair logs.
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAddVehicle}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md shadow-indigo-600/30 cursor-pointer transition-all flex items-center space-x-1.5"
          >
            <i className="fa-solid fa-plus"></i>
            <span>Add Vehicle</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddRoute}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md shadow-teal-600/30 cursor-pointer transition-all flex items-center space-x-1.5"
          >
            <i className="fa-solid fa-route"></i>
            <span>Add Route</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddDriver}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md shadow-amber-600/30 cursor-pointer transition-all flex items-center space-x-1.5"
          >
            <i className="fa-solid fa-user-plus"></i>
            <span>Add Driver</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAddMaintenance()}
            className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md cursor-pointer transition-all flex items-center space-x-1.5"
          >
            <i className="fa-solid fa-wrench"></i>
            <span>Log Repair / Maint</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center text-xl font-bold">
            <i className="fa-solid fa-truck"></i>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Fleet Vehicles</span>
            <span className="text-2xl font-black text-slate-900">{vehicles.length}</span>
            <span className="text-[10px] text-emerald-600 font-bold block">
              {vehicles.filter((v) => v.status === 'Active / On Route' || v.status === 'Available in Depot').length} Operational
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-cyan-100 text-cyan-700 rounded-2xl flex items-center justify-center text-xl font-bold">
            <i className="fa-solid fa-temperature-arrow-down"></i>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Cold-Chain Vans</span>
            <span className="text-2xl font-black text-cyan-900">
              {vehicles.filter((v) => v.tempControlled).length}
            </span>
            <span className="text-[10px] text-cyan-600 font-bold block">2°C - 8°C Calibrated</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center text-xl font-bold">
            <i className="fa-solid fa-id-card"></i>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Driver Roster</span>
            <span className="text-2xl font-black text-slate-900">{drivers.length}</span>
            <span className="text-[10px] text-amber-600 font-bold block">
              {drivers.filter((d) => d.status === 'Active Duty' || d.status === 'On Route').length} Active Drivers
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center text-xl font-bold">
            <i className="fa-solid fa-route"></i>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Active Routes</span>
            <span className="text-2xl font-black text-slate-900">{routes.length}</span>
            <span className="text-[10px] text-emerald-600 font-bold block">Inter-city & Urban</span>
          </div>
        </div>
      </div>

      {/* Tabs & Search Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Navigation Tabs */}
        <div className="flex space-x-2 bg-slate-100 p-1.5 rounded-xl text-xs font-bold w-full md:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('vehicles')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'vehicles' ? 'bg-white text-indigo-700 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-van-shuttle"></i>
            <span>Fleet Vehicles ({vehicles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('routes')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'routes' ? 'bg-white text-teal-700 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-map-location-dot"></i>
            <span>Delivery Routes ({routes.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('drivers')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'drivers' ? 'bg-white text-amber-700 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-user-gear"></i>
            <span>Drivers & HR ({drivers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('maintenance')}
            className={`px-4 py-2 rounded-lg transition-all cursor-pointer flex items-center space-x-2 ${
              activeTab === 'maintenance' ? 'bg-white text-rose-700 shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-screwdriver-wrench"></i>
            <span>Maintenance & Major Changes ({allMaintenanceLogs.length})</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search fleet, route, driver..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>
      </div>

      {/* TAB CONTENT 1: FLEET VEHICLES TABLE */}
      {activeTab === 'vehicles' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Vehicle Plate & Model</th>
                  <th className="py-3 px-4">Type & Capacity</th>
                  <th className="py-3 px-4 text-center">Cold Chain Status</th>
                  <th className="py-3 px-4">Assigned Driver</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Odometer (Km)</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((v) => {
                  const assignedDrvObj = drivers.find((d) => d.id === v.assignedDriverId);
                  return (
                    <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-black text-indigo-700 text-sm block">{v.plateNo}</span>
                        <span className="font-bold text-slate-900 block">{v.model}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Chassis: {v.chassisNo}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 block">{v.type}</span>
                        <span className="text-[11px] text-slate-500">Capacity: {v.capacityKg.toLocaleString()} kg</span>
                        <span className="text-[10px] text-slate-400 block font-semibold">Fuel: {v.fuelType}</span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {v.tempControlled ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                            <i className="fa-solid fa-snowflake mr-1"></i>
                            {v.minTempC}°C to {v.maxTempC}°C
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            Ambient / Dry Cargo
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {assignedDrvObj ? (
                          <div>
                            <span className="font-bold text-slate-900 block">{assignedDrvObj.name}</span>
                            <span className="text-[10px] text-slate-500">{assignedDrvObj.phone}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Unassigned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            v.status === 'Active / On Route'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : v.status === 'Available in Depot'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : v.status === 'Under Maintenance'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-800">
                        {v.currentOdometerKm.toLocaleString()} km
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditVehicle(v)}
                            title="Edit Vehicle Profile"
                            className="p-1.5 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenAddMaintenance(v.id)}
                            title="Log Repair / Major Changes"
                            className="p-1.5 bg-slate-100 hover:bg-amber-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                          >
                            <i className="fa-solid fa-wrench"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVehicle(v.id, v.plateNo)}
                            title="Decommission / Remove Vehicle"
                            className="p-1.5 bg-slate-100 hover:bg-rose-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                          >
                            <i className="fa-solid fa-trash-can"></i>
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
      )}

      {/* TAB CONTENT 2: DELIVERY ROUTES TABLE */}
      {activeTab === 'routes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Route Code</th>
                  <th className="py-3 px-4">Origin Hub & Destination Districts</th>
                  <th className="py-3 px-4 text-right">Distance (Km)</th>
                  <th className="py-3 px-4 text-right">Est. Hours</th>
                  <th className="py-3 px-4 text-right">Toll Expense</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoutes.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-black text-teal-700">{r.routeCode}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{r.destinationDistricts}</span>
                      <span className="text-[10px] text-slate-500 block">Origin: {r.originHub}</span>
                      {r.notes && <span className="text-[10px] text-indigo-600 font-semibold block">{r.notes}</span>}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-800">{r.distanceKm} km</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-800">{r.estimatedHours} hrs</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">{formatPKR(r.tollExpensePkr)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          r.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditRoute(r)}
                          className="p-1.5 bg-slate-100 hover:bg-teal-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                        >
                          <i className="fa-solid fa-pen-to-square"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoute(r.id, r.routeCode)}
                          className="p-1.5 bg-slate-100 hover:bg-rose-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: DRIVERS & HR ROSTER TABLE */}
      {activeTab === 'drivers' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Driver Name & CNIC</th>
                  <th className="py-3 px-4">Mobile & License Details</th>
                  <th className="py-3 px-4">Assigned Vehicle</th>
                  <th className="py-3 px-4 text-right">Monthly Salary</th>
                  <th className="py-3 px-4 text-center">Safety Score</th>
                  <th className="py-3 px-4 text-center">HR Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrivers.map((d) => {
                  const assignedVehObj = vehicles.find((v) => v.id === d.assignedVehicleId);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 text-sm block">{d.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">CNIC: {d.cnic}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-indigo-700 block">{d.phone}</span>
                        <span className="text-[11px] text-slate-700 font-medium">Lic: {d.licenseNo} ({d.licenseCategory})</span>
                        <span className="text-[10px] text-slate-400 block">Expires: {d.licenseExpiry}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        {assignedVehObj ? (
                          <div>
                            <span className="font-mono font-bold text-indigo-800 block">{assignedVehObj.plateNo}</span>
                            <span className="text-[10px] text-slate-500">{assignedVehObj.model}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Unassigned Pool</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatPKR(d.monthlySalaryPkr)}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-mono font-black text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {d.safetyScore}%
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            d.status === 'Active Duty' || d.status === 'On Route'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : d.status === 'On Leave'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEditDriver(d)}
                            className="p-1.5 bg-slate-100 hover:bg-amber-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                          >
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDriver(d.id, d.name)}
                            className="p-1.5 bg-slate-100 hover:bg-rose-600 hover:text-white rounded-lg text-slate-600 transition-all cursor-pointer"
                          >
                            <i className="fa-solid fa-trash-can"></i>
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
      )}

      {/* TAB CONTENT 4: MAINTENANCE & MAJOR CHANGES HISTORY */}
      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="font-extrabold text-xs text-slate-800 uppercase">
              Vehicle Maintenance, Freezer Calibrations & Engine Overhauls
            </span>
            <button
              type="button"
              onClick={() => handleOpenAddMaintenance()}
              className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm cursor-pointer"
            >
              + Add Maintenance Log
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Date & Vehicle</th>
                  <th className="py-3 px-4">Maintenance Type</th>
                  <th className="py-3 px-4">Description & Workshop Vendor</th>
                  <th className="py-3 px-4">Major Changes Log</th>
                  <th className="py-3 px-4 text-right">Cost (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allMaintenanceLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-bold text-slate-900 block">{log.serviceDate}</span>
                      <span className="font-black text-indigo-700">{log.vehiclePlate}</span>
                      <span className="text-[10px] text-slate-400 block">{log.vehicleModel}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-indigo-50 text-indigo-800 border border-indigo-200">
                        {log.type}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{log.description}</p>
                      <p className="text-[10px] text-slate-500">Workshop: {log.workshopVendor}</p>
                    </td>

                    <td className="py-3.5 px-4">
                      {log.majorChangesNotes ? (
                        <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px]">
                          <strong className="font-bold">Major Upgrade / Modification:</strong> {log.majorChangesNotes}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Standard Service</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      {formatPKR(log.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT VEHICLE */}
      {showVehicleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-black text-indigo-900">
                {editingVehicle ? 'Edit Fleet Vehicle Profile' : 'Add New Express Fleet Vehicle'}
              </h3>
              <button
                onClick={() => setShowVehicleModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Registration Plate #</label>
                  <input
                    type="text"
                    required
                    value={vPlate}
                    onChange={(e) => setVPlate(e.target.value)}
                    placeholder="LHR-4812"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold text-indigo-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vehicle Model & Make</label>
                  <input
                    type="text"
                    required
                    value={vModel}
                    onChange={(e) => setVModel(e.target.value)}
                    placeholder="Toyota Hino Cold Express 2024"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vehicle Category</label>
                  <select
                    value={vType}
                    onChange={(e) => setVType(e.target.value as FleetVehicle['type'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Cold-Chain Freezer Van">Cold-Chain Freezer Van</option>
                    <option value="Reefer Truck (10-Ton)">Reefer Truck (10-Ton)</option>
                    <option value="Thermo Container Van">Thermo Container Van</option>
                    <option value="Express Delivery Scooter">Express Delivery Scooter</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Load Capacity (Kg)</label>
                  <input
                    type="number"
                    value={vCapacity}
                    onChange={(e) => setVCapacity(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-900">2°C - 8°C Cold-Chain Temperature Control?</span>
                  <input
                    type="checkbox"
                    checked={vTempControlled}
                    onChange={(e) => setVTempControlled(e.target.checked)}
                    className="w-4 h-4 text-cyan-600 rounded cursor-pointer"
                  />
                </div>
                {vTempControlled && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-cyan-800">Min Temp (°C)</label>
                      <input
                        type="number"
                        value={vMinTemp}
                        onChange={(e) => setVMinTemp(Number(e.target.value))}
                        className="w-full bg-white border border-cyan-300 rounded-xl p-2 text-center font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-cyan-800">Max Temp (°C)</label>
                      <input
                        type="number"
                        value={vMaxTemp}
                        onChange={(e) => setVMaxTemp(Number(e.target.value))}
                        className="w-full bg-white border border-cyan-300 rounded-xl p-2 text-center font-mono font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Operational Status</label>
                  <select
                    value={vStatus}
                    onChange={(e) => setVStatus(e.target.value as FleetVehicle['status'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Available in Depot">Available in Depot</option>
                    <option value="Active / On Route">Active / On Route</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Assigned Driver</label>
                  <select
                    value={vDriver}
                    onChange={(e) => setVDriver(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="">Unassigned</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.phone})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fuel Type</label>
                  <select
                    value={vFuel}
                    onChange={(e) => setVFuel(e.target.value as FleetVehicle['fuelType'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="EV Hybrid">EV Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Current Odometer (Km)</label>
                  <input
                    type="number"
                    value={vOdometer}
                    onChange={(e) => setVOdometer(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowVehicleModal(false)}
                  className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/30 cursor-pointer"
                >
                  Save Vehicle Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT ROUTE */}
      {showRouteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-black text-teal-900">
                {editingRoute ? 'Edit Delivery Route' : 'Add New Delivery Route'}
              </h3>
              <button
                onClick={() => setShowRouteModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Route Code</label>
                <input
                  type="text"
                  required
                  value={rCode}
                  onChange={(e) => setRCode(e.target.value)}
                  placeholder="RT-LHR-ISB-01"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold text-teal-700"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Origin Warehouse Hub</label>
                <input
                  type="text"
                  required
                  value={rOrigin}
                  onChange={(e) => setROrigin(e.target.value)}
                  placeholder="Central Warehouse Depot Lahore"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Destination Cities / Districts</label>
                <input
                  type="text"
                  required
                  value={rDests}
                  onChange={(e) => setRDests(e.target.value)}
                  placeholder="Gujranwala - Jhelum - Rawalpindi - Islamabad"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Distance (Km)</label>
                  <input
                    type="number"
                    value={rDistance}
                    onChange={(e) => setRDistance(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Est. Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    value={rHours}
                    onChange={(e) => setRHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Toll PKR</label>
                  <input
                    type="number"
                    value={rToll}
                    onChange={(e) => setRToll(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Route Status</label>
                <select
                  value={rStatus}
                  onChange={(e) => setRStatus(e.target.value as FleetRoute['status'])}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                >
                  <option value="Active">Active Route</option>
                  <option value="Blocked / Weather Alert">Blocked / Weather Alert</option>
                  <option value="Under Repair">Under Repair</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRouteModal(false)}
                  className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-teal-600/30 cursor-pointer"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT DRIVER */}
      {showDriverModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-black text-amber-900">
                {editingDriver ? 'Edit Driver HR Record' : 'Add New Fleet Driver'}
              </h3>
              <button
                onClick={() => setShowDriverModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveDriver} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Driver Full Name</label>
                <input
                  type="text"
                  required
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  placeholder="Tariq Mehmood"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">CNIC Number</label>
                  <input
                    type="text"
                    required
                    value={dCnic}
                    onChange={(e) => setDCnic(e.target.value)}
                    placeholder="35202-1234567-1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={dPhone}
                    onChange={(e) => setDPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">License No</label>
                  <input
                    type="text"
                    required
                    value={dLicNo}
                    onChange={(e) => setDLicNo(e.target.value)}
                    placeholder="LHR-HTV-991028"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">License Category</label>
                  <select
                    value={dLicCategory}
                    onChange={(e) => setDLicCategory(e.target.value as FleetDriver['licenseCategory'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="HTV (Heavy Trans Vehicle)">HTV (Heavy Trans Vehicle)</option>
                    <option value="LTV (Light Trans Vehicle)">LTV (Light Trans Vehicle)</option>
                    <option value="Motorcycle / Scooter">Motorcycle / Scooter</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Salary (PKR)</label>
                  <input
                    type="number"
                    value={dSalary}
                    onChange={(e) => setDSalary(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">HR Status</label>
                  <select
                    value={dStatus}
                    onChange={(e) => setDStatus(e.target.value as FleetDriver['status'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Active Duty">Active Duty</option>
                    <option value="On Route">On Route</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowDriverModal(false)}
                  className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-amber-600/30 cursor-pointer"
                >
                  Save Driver Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LOG MAINTENANCE & MAJOR CHANGES */}
      {showMaintModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 text-slate-900 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="text-lg font-black text-rose-900">Log Vehicle Maintenance & Major Repairs</h3>
              <button
                onClick={() => setShowMaintModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveMaintenance} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Fleet Vehicle</label>
                <select
                  value={maintVehicleId}
                  onChange={(e) => setMaintVehicleId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plateNo} - {v.model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Service Type</label>
                  <select
                    value={mType}
                    onChange={(e) => setMType(e.target.value as VehicleMaintenanceLog['type'])}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    <option value="Oil & Filter">Oil & Filter</option>
                    <option value="Freezer Unit Calibration">Freezer Unit Calibration</option>
                    <option value="Tire Replacement">Tire Replacement</option>
                    <option value="Brake System">Brake System</option>
                    <option value="Major Engine Overhaul">Major Engine Overhaul</option>
                    <option value="Accident Repair">Accident Repair</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cost (PKR)</label>
                  <input
                    type="number"
                    value={mCost}
                    onChange={(e) => setMCost(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Service Description</label>
                <input
                  type="text"
                  required
                  value={mDesc}
                  onChange={(e) => setMDesc(e.target.value)}
                  placeholder="Routine filter change and coolant seals..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Workshop / Vendor Name</label>
                <input
                  type="text"
                  required
                  value={mVendor}
                  onChange={(e) => setMVendor(e.target.value)}
                  placeholder="Toyota Authorized Workshop Lahore"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="block font-bold text-amber-900 mb-1">Major Changes & Upgrades Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={mMajorNotes}
                  onChange={(e) => setMMajorNotes(e.target.value)}
                  placeholder="Note major engine overhauls, 5G IoT telemetry retrofits, or new freezer units..."
                  className="w-full bg-amber-50/50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowMaintModal(false)}
                  className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-rose-600/30 cursor-pointer"
                >
                  Save Maintenance Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
