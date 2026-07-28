import React, { useState, useEffect } from 'react';
import { Vendor } from '../types';

interface VendorModalProps {
  isOpen: boolean;
  vendorToEdit: Vendor | null;
  onClose: () => void;
  onSave: (vendorData: Partial<Vendor>, isEdit: boolean) => void;
}

export const VendorModal: React.FC<VendorModalProps> = ({
  isOpen,
  vendorToEdit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [balance, setBalance] = useState(0);
  const [status, setStatus] = useState<'Active' | 'Pending'>('Active');
  const [ntn, setNtn] = useState('');
  const [contact, setContact] = useState('');

  useEffect(() => {
    if (vendorToEdit) {
      setName(vendorToEdit.name);
      setCategory(vendorToEdit.category);
      setBalance(vendorToEdit.balance);
      setStatus(vendorToEdit.status);
      setNtn(vendorToEdit.ntn || '');
      setContact(vendorToEdit.contact || '');
    } else {
      setName('');
      setCategory('Antibiotics & General');
      setBalance(0);
      setStatus('Active');
      setNtn('4019283-0');
      setContact('+92 42 30000000');
    }
  }, [vendorToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        id: vendorToEdit ? vendorToEdit.id : `VEND-${Math.floor(100 + Math.random() * 900)}`,
        name: name.trim(),
        category,
        balance: Number(balance),
        status,
        ntn,
        contact,
      },
      !!vendorToEdit
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-truck-field text-lg"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                {vendorToEdit ? 'Edit Vendor Details' : 'Add New Vendor Supplier'}
              </h3>
              <p className="text-xs text-slate-500">Monitored by Vendors AI Agent</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Vendor / Supplier Company Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. BioHealth Laboratories Ltd"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category / Specialty</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Antibiotics & Vaccines"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">AP Payable Balance (PKR)</label>
              <input
                type="number"
                required
                value={balance}
                onChange={(e) => setBalance(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">FBR NTN Number</label>
              <input
                type="text"
                value={ntn}
                onChange={(e) => setNtn(e.target.value)}
                placeholder="e.g. 4019283-0"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+92 42 35810011"
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Active' | 'Pending')}
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Active">Active Supplier</option>
              <option value="Pending">Pending Audit</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              {vendorToEdit ? 'Save Changes' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
