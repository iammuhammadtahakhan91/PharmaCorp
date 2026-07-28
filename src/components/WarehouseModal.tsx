import React, { useState, useEffect } from 'react';
import { Medicine } from '../types';

interface WarehouseModalProps {
  isOpen: boolean;
  itemToEdit: Medicine | null;
  onClose: () => void;
  onSave: (itemData: Partial<Medicine>, isEdit: boolean) => void;
}

export const WarehouseModal: React.FC<WarehouseModalProps> = ({
  isOpen,
  itemToEdit,
  onClose,
  onSave,
}) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [batch, setBatch] = useState('');
  const [expiry, setExpiry] = useState('');
  const [stock, setStock] = useState(100);
  const [threshold, setThreshold] = useState(50);
  const [price, setPrice] = useState(100);
  const [formula, setFormula] = useState('');

  useEffect(() => {
    if (itemToEdit) {
      setCode(itemToEdit.code);
      setName(itemToEdit.name);
      setBatch(itemToEdit.batch);
      setExpiry(itemToEdit.expiry);
      setStock(itemToEdit.stock);
      setThreshold(itemToEdit.threshold);
      setPrice(itemToEdit.price);
      setFormula(itemToEdit.formula || '');
    } else {
      setCode(`MED-${Math.floor(500 + Math.random() * 400)}`);
      setName('');
      setBatch(`BAT-${new Date().getFullYear()}X`);
      setExpiry('2028-06-30');
      setStock(500);
      setThreshold(100);
      setPrice(250);
      setFormula('Active Pharmaceutical Ingredient');
    }
  }, [itemToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave(
      {
        code,
        name: name.trim(),
        batch,
        expiry,
        stock: Number(stock),
        threshold: Number(threshold),
        price: Number(price),
        formula,
      },
      !!itemToEdit
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-slate-800">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600">
              <i className="fa-solid fa-pills text-lg"></i>
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">
                {itemToEdit ? 'Edit Pharmaceutical Stock' : 'Add New Medicine Item'}
              </h3>
              <p className="text-xs text-slate-500">Monitored by Warehouse AI Agent</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 cursor-pointer">
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Item Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Batch Number</label>
              <input
                type="text"
                required
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Medicine Name & Packaging</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ceftriaxone 1g Injection (Box of 10)"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Formula / Composition</label>
            <input
              type="text"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              placeholder="e.g. Ceftriaxone Sodium"
              className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Unit Price (PKR)</label>
              <input
                type="number"
                required
                min="1"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Stock Quantity</label>
              <input
                type="number"
                required
                min="0"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Safety Alert Threshold</label>
              <input
                type="number"
                required
                min="1"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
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
              {itemToEdit ? 'Update Stock' : 'Save Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
