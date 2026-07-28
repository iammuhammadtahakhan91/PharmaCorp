import React, { useState } from 'react';
import { Medicine, Order } from '../types';
import { formatPKR } from '../utils/format';

interface PosCartItem {
  medicine: Medicine;
  quantity: number;
}

interface PosCounterViewProps {
  warehouse: Medicine[];
  setWarehouse: React.Dispatch<React.SetStateAction<Medicine[]>>;
  orders?: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
}

export const PosCounterView: React.FC<PosCounterViewProps> = ({
  warehouse,
  setWarehouse,
  orders = [],
  setOrders,
  addAILog,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [walkinClientName, setWalkinClientName] = useState('Walk-in Bulk Customer');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Online PKR'>('Cash');

  // Add item to cart
  const addToCart = (med: Medicine) => {
    if (med.stock <= 0) {
      alert('Out of stock in warehouse!');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.medicine.code === med.code);
      if (existing) {
        if (existing.quantity >= med.stock) {
          alert(`Maximum available stock reached (${med.stock} units)`);
          return prev;
        }
        return prev.map((item) =>
          item.medicine.code === med.code ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { medicine: med, quantity: 1 }];
    });
  };

  const updateQuantity = (code: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.medicine.code !== code));
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (item.medicine.code === code) {
          const max = item.medicine.stock;
          return { ...item, quantity: Math.min(max, qty) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (code: string) => {
    setCart((prev) => prev.filter((item) => item.medicine.code !== code));
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => {
    const unitPrice = item.medicine.price;
    const discount = item.medicine.discountRate ? (unitPrice * item.medicine.discountRate) / 100 : 0;
    const finalPrice = unitPrice - discount;
    return acc + finalPrice * item.quantity;
  }, 0);

  const gstTax = subtotal * 0.18;
  const grandTotal = subtotal + gstTax;

  const [completedSlip, setCompletedSlip] = useState<{
    orderId: string;
    client: string;
    date: string;
    time: string;
    paymentMethod: string;
    items: PosCartItem[];
    subtotal: number;
    gstTax: number;
    grandTotal: number;
  } | null>(null);

  const handleCheckoutPOS = () => {
    if (cart.length === 0) {
      alert('Please add medicines to the POS cart first.');
      return;
    }

    // 1. Deduct warehouse stock
    setWarehouse((prev) =>
      prev.map((med) => {
        const cartItem = cart.find((ci) => ci.medicine.code === med.code);
        if (cartItem) {
          return { ...med, stock: med.stock - cartItem.quantity };
        }
        return med;
      })
    );

    // 2. Add POS order record
    const posOrderId = `POS-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemsSummary = cart.map((ci) => `${ci.medicine.name} x ${ci.quantity}`).join(', ');

    const newOrder: Order = {
      id: posOrderId,
      client: walkinClientName,
      date: new Date().toISOString().split('T')[0],
      total: grandTotal,
      status: 'Delivered',
      type: 'Direct',
      items: itemsSummary,
    };

    setOrders((prev) => [newOrder, ...prev]);

    addAILog(
      'Warehouse POS AI Agent',
      'low',
      `Completed direct POS counter sale ${posOrderId} for ${walkinClientName}. Total: ${formatPKR(grandTotal)} paid via ${paymentMethod}.`
    );

    // Set printable slip modal payload
    setCompletedSlip({
      orderId: posOrderId,
      client: walkinClientName,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      paymentMethod,
      items: [...cart],
      subtotal,
      gstTax,
      grandTotal,
    });

    setCart([]);
  };

  const handlePrintDraftCartSlip = () => {
    if (cart.length === 0) {
      alert('POS cart is empty! Add medicines to generate a printable draft/proforma slip.');
      return;
    }

    setCompletedSlip({
      orderId: `EST-${Math.floor(1000 + Math.random() * 9000)}`,
      client: `${walkinClientName} (Proforma)`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      paymentMethod,
      items: [...cart],
      subtotal,
      gstTax,
      grandTotal,
    });
  };

  const posOrders = orders.filter((o) => o.id.startsWith('POS-') || o.type === 'Direct');

  const handleRePrintOrderSlip = (order: Order) => {
    const itemsList: PosCartItem[] = order.items
      ? order.items.split(', ').map((str) => {
          const parts = str.split(' x ');
          const name = parts[0] || 'Pharma Product';
          const qty = parseInt(parts[1] || '1', 10);
          return {
            medicine: {
              code: 'MED-POS',
              name,
              price: qty > 0 ? (order.total / 1.18) / qty : 1000,
              stock: 100,
              threshold: 10,
              batch: 'BATCH-2026',
              expiry: '2028-12-31',
            },
            quantity: qty,
          };
        })
      : [];

    const estSubtotal = order.total / 1.18;
    const estTax = order.total - estSubtotal;

    setCompletedSlip({
      orderId: order.id,
      client: order.client,
      date: order.date,
      time: '12:00 PM',
      paymentMethod: 'Cash / Terminal',
      items:
        itemsList.length > 0
          ? itemsList
          : [
              {
                medicine: {
                  code: 'MED-POS',
                  name: order.items || 'Direct POS Counter Dispatch',
                  price: estSubtotal,
                  stock: 100,
                  threshold: 10,
                  batch: 'BATCH-POS',
                  expiry: '2028-12-31',
                },
                quantity: 1,
              },
            ],
      subtotal: estSubtotal,
      gstTax: estTax,
      grandTotal: order.total,
    });
  };

  const triggerPrintSlip = () => {
    window.print();
  };

  const filteredWarehouse = warehouse.filter(
    (w) =>
      !w.quarantined &&
      (w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (w.gtinBarcode && w.gtinBarcode.includes(searchQuery)))
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-md shadow-indigo-600/30">
              <i className="fa-solid fa-cash-register text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Warehouse Direct Sales Terminal (POS)</h3>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              Instant Stock Deduction
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Fast counter checkout for walk-in bulk buyers, hospital emergency requisitions, and direct pharmacy pickup with instant inventory deduction.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: MEDICINE CATALOG & GTIN BARCODE SEARCH (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative text-xs">
              <i className="fa-solid fa-barcode absolute left-3.5 top-3 text-slate-400"></i>
              <input
                type="text"
                placeholder="Scan GTIN Barcode or search medicine name/code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredWarehouse.map((med) => (
              <div
                key={med.code}
                onClick={() => addToCart(med)}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between text-xs space-y-2"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="font-extrabold text-indigo-600 font-mono text-[11px]">{med.code}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        med.stock > med.threshold
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {med.stock} in stock
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{med.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Location: {med.location || 'Aisle 1'}</p>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100 pt-2">
                  <span className="font-black text-slate-900">{formatPKR(med.price)}</span>
                  <span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg hover:bg-indigo-100">
                    <i className="fa-solid fa-cart-plus mr-1"></i> Add to POS
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: POS CART & CHECKOUT TERMINAL */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h4 className="font-extrabold text-slate-900 text-base flex items-center">
              <i className="fa-solid fa-basket-shopping text-indigo-600 mr-2"></i>
              Active POS Order
            </h4>
            <span className="bg-slate-100 text-slate-700 font-mono text-[11px] font-bold px-2 py-0.5 rounded">
              {cart.length} Items
            </span>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Customer / Pharmacy Name:</label>
            <input
              type="text"
              value={walkinClientName}
              onChange={(e) => setWalkinClientName(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
            />
          </div>

          {/* Cart Itemized List */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <p className="text-slate-400 text-center py-6">POS Cart is empty. Click medicines on the left to add.</p>
            ) : (
              cart.map((item) => (
                <div key={item.medicine.code} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-900 block truncate max-w-[140px]">{item.medicine.name}</span>
                    <span className="text-[10px] text-slate-500">{formatPKR(item.medicine.price)} / unit</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.medicine.code, item.quantity - 1)}
                        className="px-2 py-0.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-black"
                      >
                        -
                      </button>
                      <span className="px-2 font-mono font-bold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.medicine.code, item.quantity + 1)}
                        className="px-2 py-0.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-black"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.medicine.code)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Payment Method:</label>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {(['Cash', 'Card', 'Online PKR'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-1.5 rounded-lg font-bold border transition-all cursor-pointer text-center ${
                    paymentMethod === m
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Totals Box */}
          <div className="bg-slate-900 text-white p-4 rounded-xl space-y-1 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-rose-400 font-bold">
              <span>FBR 18% GST Tax:</span>
              <span>+{formatPKR(gstTax)}</span>
            </div>
            <div className="flex justify-between text-white font-black text-sm pt-2 border-t border-slate-800">
              <span>Grand Total:</span>
              <span>{formatPKR(grandTotal)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handlePrintDraftCartSlip}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-2.5 px-3 rounded-xl border border-indigo-200 cursor-pointer transition-all text-center text-xs flex items-center justify-center space-x-1.5"
            >
              <i className="fa-solid fa-print"></i>
              <span>Print Draft Slip</span>
            </button>
            <button
              type="button"
              onClick={handleCheckoutPOS}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2.5 px-3 rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all text-center text-xs flex items-center justify-center space-x-1.5"
            >
              <i className="fa-solid fa-check-double"></i>
              <span>Checkout & Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* RECENT POS DIRECT SALES & SLIPS HISTORY */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-100 text-indigo-700 p-2 rounded-xl">
              <i className="fa-solid fa-receipt text-sm"></i>
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">Recent POS Sales & Thermal Slips</h4>
              <p className="text-xs text-slate-500">Re-generate or print thermal slips for direct counter dispatches</p>
            </div>
          </div>
          <span className="bg-slate-100 text-slate-700 font-mono text-xs font-bold px-3 py-1 rounded-full">
            {posOrders.length} Recent Transactions
          </span>
        </div>

        {posOrders.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No direct POS sales completed yet in this session. Complete a checkout above to view printable slips.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer / Pharmacy</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Items Summary</th>
                  <th className="p-3 text-right">Total Amount</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {posOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono font-extrabold text-indigo-600">{ord.id}</td>
                    <td className="p-3 font-bold text-slate-900">{ord.client}</td>
                    <td className="p-3 font-mono text-slate-500">{ord.date}</td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">{ord.items}</td>
                    <td className="p-3 text-right font-black text-slate-900">{formatPKR(ord.total)}</td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleRePrintOrderSlip(ord)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow-xs transition-all cursor-pointer inline-flex items-center space-x-1"
                      >
                        <i className="fa-solid fa-print text-[10px]"></i>
                        <span>Print Thermal Slip</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* PRINTABLE SALE SLIP / RECEIPT MODAL */}
      {completedSlip && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 text-slate-900 space-y-4">
            {/* Thermal Print Slip Container */}
            <div id="printable-pos-slip" className="bg-slate-50 p-6 rounded-2xl border border-slate-300 font-mono text-xs space-y-4">
              <div className="text-center border-b border-dashed border-slate-400 pb-3">
                <div className="font-black text-sm text-indigo-900 uppercase">PHARMACORP ENTERPRISE ERP</div>
                <div className="text-[10px] text-slate-600">Warehouse Direct Counter Terminal</div>
                <div className="text-[9px] text-slate-500 font-bold">FBR TAX INVOICE QR # {completedSlip.orderId}</div>
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order ID:</span>
                  <span className="font-bold">{completedSlip.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold">{completedSlip.client}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date/Time:</span>
                  <span>{completedSlip.date} {completedSlip.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment:</span>
                  <span className="font-bold text-indigo-700">{completedSlip.paymentMethod}</span>
                </div>
              </div>

              {/* Items Table */}
              <div className="border-y border-dashed border-slate-400 py-2 space-y-1 text-[11px]">
                <div className="flex justify-between font-bold text-slate-700 border-b border-slate-200 pb-1">
                  <span>Item & Qty</span>
                  <span>Amount</span>
                </div>
                {completedSlip.items.map((it) => (
                  <div key={it.medicine.code} className="flex justify-between text-slate-800">
                    <span className="truncate max-w-[200px]">
                      {it.medicine.name} (x{it.quantity})
                    </span>
                    <span>{formatPKR(it.medicine.price * it.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* Financial Totals */}
              <div className="space-y-1 text-[11px] pt-1">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>{formatPKR(completedSlip.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>FBR 18% GST Tax:</span>
                  <span>+{formatPKR(completedSlip.gstTax)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-400 pt-1">
                  <span>GRAND TOTAL:</span>
                  <span>{formatPKR(completedSlip.grandTotal)}</span>
                </div>
              </div>

              <div className="text-center pt-2 text-[9px] text-slate-500 border-t border-dashed border-slate-300">
                <p>DRAP Licensed Pharmaceuticals & Cold Chain Verified.</p>
                <p className="font-bold mt-0.5 text-indigo-800">Thank you for choosing PharmaCorp!</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setCompletedSlip(null)}
                className="w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs py-3 rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={triggerPrintSlip}
                className="w-2/3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <i className="fa-solid fa-print"></i>
                <span>Print Sale Slip / Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
