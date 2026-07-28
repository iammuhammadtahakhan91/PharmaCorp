import React, { useState, useMemo } from 'react';
import { Customer, Medicine, Order } from '../types';
import { formatPKR } from '../utils/format';

export interface CartItem {
  code: string;
  name: string;
  batch: string;
  price: number;
  qty: number;
  stock: number;
  formula?: string;
}

interface OrderBookingViewProps {
  customers: Customer[];
  warehouse: Medicine[];
  onBookOrder: (newOrder: Order, itemsUpdated: { code: string; qty: number }[]) => void;
  addAILog: (agent: string, severity: 'low' | 'medium' | 'high' | 'critical', msg: string) => void;
  setPreviewOrder: (order: Order) => void;
  recentOrders: Order[];
}

export const OrderBookingView: React.FC<OrderBookingViewProps> = ({
  customers,
  warehouse,
  onBookOrder,
  addAILog,
  setPreviewOrder,
  recentOrders,
}) => {
  // Client & Order metadata state
  const [selectedClientName, setSelectedClientName] = useState<string>(customers[0]?.name || '');
  const [deliveryType, setDeliveryType] = useState<'Standard Distribution' | 'Cold-Chain Refrigerated' | 'Express Emergency Air'>('Standard Distribution');
  const [poRefNumber, setPoRefNumber] = useState<string>(`PO-${Math.floor(100000 + Math.random() * 900000)}`);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Item selector state
  const [selectedMedCode, setSelectedMedCode] = useState<string>(warehouse[0]?.code || '');
  const [itemQty, setItemQty] = useState<number>(50);
  const [itemSearch, setItemSearch] = useState<string>('');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // AI Validation state
  const [aiAnalysis, setAiAnalysis] = useState<{
    status: 'none' | 'passed' | 'warning' | 'failed';
    message: string;
    details: string[];
  }>({ status: 'none', message: '', details: [] });

  // Selected Customer details
  const currentCustomer = useMemo(() => {
    return customers.find((c) => c.name === selectedClientName) || customers[0];
  }, [customers, selectedClientName]);

  // Selected Medicine details
  const currentMed = useMemo(() => {
    return warehouse.find((w) => w.code === selectedMedCode) || warehouse[0];
  }, [warehouse, selectedMedCode]);

  // Filtered warehouse items for dropdown search
  const filteredWarehouse = useMemo(() => {
    if (!itemSearch.trim()) return warehouse;
    const q = itemSearch.toLowerCase();
    return warehouse.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        (m.formula && m.formula.toLowerCase().includes(q))
    );
  }, [warehouse, itemSearch]);

  // Financial calculations
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return Math.round((subtotal * discountPercent) / 100);
  }, [subtotal, discountPercent]);

  const netTotal = useMemo(() => {
    return Math.max(0, subtotal - discountAmount);
  }, [subtotal, discountAmount]);

  const estimatedGST = useMemo(() => {
    // 18% Sales tax breakdown preview
    return Math.round(netTotal * 0.18);
  }, [netTotal]);

  const totalWithGSTEstimate = useMemo(() => {
    return netTotal + estimatedGST;
  }, [netTotal, estimatedGST]);

  // Handle adding item to cart
  const handleAddToCart = () => {
    if (!currentMed) return;

    if (itemQty <= 0) {
      alert('Please enter a valid quantity greater than 0.');
      return;
    }

    // Check if total requested in cart exceeds warehouse stock
    const existingInCart = cart.find((i) => i.code === currentMed.code);
    const currentCartQty = existingInCart ? existingInCart.qty : 0;
    const newTotalQty = currentCartQty + itemQty;

    if (newTotalQty > currentMed.stock) {
      alert(
        `Insufficient stock for ${currentMed.name}.\nAvailable: ${currentMed.stock} units.\nAlready in cart: ${currentCartQty} units.\nRequested: ${itemQty} units.`
      );
      addAILog(
        'Order Booking AI',
        'medium',
        `Stock warning: Attempted to add ${itemQty} units of ${currentMed.name} to cart for ${selectedClientName}. Stock limit is ${currentMed.stock}.`
      );
      return;
    }

    if (existingInCart) {
      setCart(
        cart.map((item) =>
          item.code === currentMed.code
            ? { ...item, qty: item.qty + itemQty }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          code: currentMed.code,
          name: currentMed.name,
          batch: currentMed.batch,
          price: currentMed.price,
          qty: itemQty,
          stock: currentMed.stock,
          formula: currentMed.formula,
        },
      ]);
    }

    // Reset AI analysis badge since cart modified
    setAiAnalysis({ status: 'none', message: '', details: [] });
  };

  // Update item quantity directly in cart
  const handleUpdateCartQty = (code: string, newQty: number) => {
    const item = cart.find((i) => i.code === code);
    if (!item) return;

    if (newQty <= 0) {
      handleRemoveFromCart(code);
      return;
    }

    if (newQty > item.stock) {
      alert(`Cannot exceed available warehouse stock (${item.stock} units).`);
      return;
    }

    setCart(
      cart.map((i) => (i.code === code ? { ...i, qty: newQty } : i))
    );
    setAiAnalysis({ status: 'none', message: '', details: [] });
  };

  // Remove item from cart
  const handleRemoveFromCart = (code: string) => {
    setCart(cart.filter((i) => i.code !== code));
    setAiAnalysis({ status: 'none', message: '', details: [] });
  };

  // Clear entire cart
  const handleClearCart = () => {
    if (cart.length === 0) return;
    if (confirm('Are you sure you want to clear all items from the order cart?')) {
      setCart([]);
      setAiAnalysis({ status: 'none', message: '', details: [] });
    }
  };

  // Quick Preset Order Bundles
  const handleLoadPreset = (presetName: string) => {
    let presetItems: { code: string; qty: number }[] = [];

    if (presetName === 'Antibiotics') {
      // Find antibiotics like Amoxil, Augmentin, Cipro
      const amoxil = warehouse.find((w) => w.name.toLowerCase().includes('amoxil') || w.code === 'MED-102');
      const aug = warehouse.find((w) => w.name.toLowerCase().includes('augmentin') || w.code === 'MED-105');
      const cipro = warehouse.find((w) => w.name.toLowerCase().includes('cipro') || w.code === 'MED-108');

      if (amoxil) presetItems.push({ code: amoxil.code, qty: 100 });
      if (aug) presetItems.push({ code: aug.code, qty: 50 });
      if (cipro) presetItems.push({ code: cipro.code, qty: 40 });
    } else if (presetName === 'PainRelief') {
      const pan = warehouse.find((w) => w.name.toLowerCase().includes('panadol') || w.code === 'MED-101');
      const brufen = warehouse.find((w) => w.name.toLowerCase().includes('brufen') || w.code === 'MED-104');
      const disprin = warehouse.find((w) => w.name.toLowerCase().includes('disprin') || w.code === 'MED-107');

      if (pan) presetItems.push({ code: pan.code, qty: 200 });
      if (brufen) presetItems.push({ code: brufen.code, qty: 100 });
      if (disprin) presetItems.push({ code: disprin.code, qty: 80 });
    } else if (presetName === 'Gastro') {
      const risek = warehouse.find((w) => w.name.toLowerCase().includes('risek') || w.code === 'MED-103');
      const flagyl = warehouse.find((w) => w.name.toLowerCase().includes('flagyl') || w.code === 'MED-106');

      if (risek) presetItems.push({ code: risek.code, qty: 120 });
      if (flagyl) presetItems.push({ code: flagyl.code, qty: 90 });
    }

    if (presetItems.length === 0) {
      alert('Preset items not found in current warehouse catalogue.');
      return;
    }

    const newCartItems: CartItem[] = [];
    presetItems.forEach((p) => {
      const w = warehouse.find((item) => item.code === p.code);
      if (w) {
        newCartItems.push({
          code: w.code,
          name: w.name,
          batch: w.batch,
          price: w.price,
          qty: Math.min(p.qty, w.stock),
          stock: w.stock,
          formula: w.formula,
        });
      }
    });

    setCart(newCartItems);
    setAiAnalysis({ status: 'none', message: '', details: [] });
    addAILog(
      'Order Booking AI',
      'low',
      `Loaded quick preset [${presetName}] with ${newCartItems.length} items for client ${selectedClientName}.`
    );
  };

  // Run AI Risk & Compliance Pre-Check
  const handleRunAICheck = () => {
    if (cart.length === 0) {
      alert('Please add items to the cart before running AI Pre-Check.');
      return;
    }

    const details: string[] = [];
    let isWarning = false;
    let isFailed = false;

    // Check credit limit
    if (currentCustomer) {
      const projectedBalance = currentCustomer.balance + netTotal;
      if (projectedBalance > currentCustomer.creditLimit) {
        isFailed = true;
        details.push(
          `CREDIT OVERLIMIT RISK: Projected balance (${formatPKR(projectedBalance)}) exceeds client credit limit (${formatPKR(currentCustomer.creditLimit)}).`
        );
      } else if (projectedBalance > currentCustomer.creditLimit * 0.85) {
        isWarning = true;
        details.push(
          `CREDIT WARNING: Projected balance (${formatPKR(projectedBalance)}) utilizes >85% of credit limit (${formatPKR(currentCustomer.creditLimit)}).`
        );
      } else {
        details.push(
          `CREDIT APPROVED: Client balance remains healthy within approved ${formatPKR(currentCustomer.creditLimit)} limit.`
        );
      }
    }

    // Check individual stock levels
    cart.forEach((item) => {
      if (item.qty > item.stock) {
        isFailed = true;
        details.push(`STOCK DEFICIT: ${item.name} requested ${item.qty} units, but only ${item.stock} in stock.`);
      } else if (item.stock - item.qty < 30) {
        isWarning = true;
        details.push(`LOW STOCK AFTER BOOKING: ${item.name} stock will drop to ${item.stock - item.qty} units.`);
      } else {
        details.push(`STOCK RESERVED: ${item.name} (${item.qty} units verified in batch ${item.batch}).`);
      }
    });

    let status: 'passed' | 'warning' | 'failed' = 'passed';
    let message = 'Order booking fully verified & compliant with sales policies.';

    if (isFailed) {
      status = 'failed';
      message = 'Order Booking AI flagged high risk compliance issues!';
    } else if (isWarning) {
      status = 'warning';
      message = 'Order booking passed with credit or inventory warnings.';
    }

    setAiAnalysis({ status, message, details });
    addAILog(
      'Order Booking AI',
      status === 'failed' ? 'high' : status === 'warning' ? 'medium' : 'low',
      `AI Pre-Check completed for ${selectedClientName} (${cart.length} items, Total: ${formatPKR(netTotal)}). Result: [${status.toUpperCase()}].`
    );
  };

  // Submit and Confirm Order Booking
  const handleConfirmOrderBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Order cart is empty! Please add at least one medicine item to book an order.');
      return;
    }

    // Final stock availability check
    for (const item of cart) {
      const realStockItem = warehouse.find((w) => w.code === item.code);
      if (!realStockItem || item.qty > realStockItem.stock) {
        alert(
          `Stock error! Item ${item.name} has only ${realStockItem?.stock || 0} units remaining.`
        );
        addAILog(
          'Order Booking AI',
          'high',
          `Order booking rejected for ${selectedClientName}: Insufficient stock for ${item.name}.`
        );
        return;
      }
    }

    // Check credit limit blocking
    if (currentCustomer) {
      const projectedBalance = currentCustomer.balance + netTotal;
      if (projectedBalance > currentCustomer.creditLimit) {
        const proceed = confirm(
          `WARNING: Booking total (${formatPKR(netTotal)}) exceeds client credit limit!\n` +
            `Current Balance: ${formatPKR(currentCustomer.balance)}\n` +
            `Credit Limit: ${formatPKR(currentCustomer.creditLimit)}\n` +
            `Projected Balance: ${formatPKR(projectedBalance)}\n\n` +
            `Do you want to force override as Administrator?`
        );
        if (!proceed) {
          addAILog(
            'Order Booking AI',
            'high',
            `Order booking cancelled by user due to credit limit breach for ${selectedClientName}.`
          );
          return;
        }
      }
    }

    // Format items string for Order record
    const itemsFormatted = cart.map((i) => `${i.name} x ${i.qty}`).join(', ');

    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      client: selectedClientName,
      date: new Date().toISOString().split('T')[0],
      total: netTotal,
      status: 'Processing',
      type: 'Booking',
      items: itemsFormatted,
    };

    const itemsUpdated = cart.map((i) => ({ code: i.code, qty: i.qty }));

    // Trigger parent callback
    onBookOrder(newOrder, itemsUpdated);

    // AI Security Log
    addAILog(
      'Order Booking AI',
      'low',
      `Multi-item order ${newOrder.id} booked for ${selectedClientName} (${cart.length} line items). Total: ${formatPKR(netTotal)}.`
    );

    // Show success dialog
    alert(
      `Order ${newOrder.id} booked successfully!\n\n` +
        `Client: ${selectedClientName}\n` +
        `Items: ${cart.length} line items\n` +
        `Grand Total: ${formatPKR(netTotal)}\n\n` +
        `Stock reserved & ledger balance updated.`
    );

    // Reset cart and form
    setCart([]);
    setDiscountPercent(0);
    setAiAnalysis({ status: 'none', message: '', details: [] });
    setPoRefNumber(`PO-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <i className="fa-solid fa-cart-flatbed text-lg"></i>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">Multi-Item Order Booking Console</h3>
            <span className="bg-indigo-100 text-indigo-700 font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-indigo-200">
              AI Order Engine Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Build multi-item pharmaceutical purchase orders with real-time stock allocation & B2B credit compliance checks.
          </p>
        </div>

        {/* Quick Stats Pills */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl">
            <span className="text-slate-400 block font-bold text-[10px] uppercase">Cart Line Items</span>
            <span className="font-black text-slate-800 text-sm">{cart.length} Items</span>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 px-3.5 py-2 rounded-xl">
            <span className="text-indigo-500 block font-bold text-[10px] uppercase">Net Booking Value</span>
            <span className="font-black text-indigo-700 text-sm">{formatPKR(netTotal)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT & MIDDLE COLUMN (2 Cols) - ORDER BUILDER */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: CLIENT & ORDER PARAMETERS */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 font-bold">1</span>
                Select B2B Pharmacy Client & Logistics
              </h4>
              <span className="text-xs font-semibold text-slate-400">Step 1 of 2</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Client Pharmacy / Hospital</label>
                <select
                  value={selectedClientName}
                  onChange={(e) => {
                    setSelectedClientName(e.target.value);
                    setAiAnalysis({ status: 'none', message: '', details: [] });
                  }}
                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.territory})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Dispatch & Urgency Type</label>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Standard Distribution">Standard Regional Distribution</option>
                  <option value="Cold-Chain Refrigerated">Cold-Chain Refrigerated Van</option>
                  <option value="Express Emergency Air">Express Emergency Air Dispatch</option>
                </select>
              </div>
            </div>

            {/* Client Credit Overview Card */}
            {currentCustomer && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Territory</span>
                  <span className="font-bold text-slate-800">{currentCustomer.territory}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Credit Limit</span>
                  <span className="font-bold text-slate-800">{formatPKR(currentCustomer.creditLimit)}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Current Ledger Balance</span>
                  <span className={`font-bold ${currentCustomer.balance > currentCustomer.creditLimit ? 'text-rose-600' : 'text-slate-800'}`}>
                    {formatPKR(currentCustomer.balance)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold text-[10px] uppercase block">Available Credit</span>
                  <span
                    className={`font-bold ${
                      currentCustomer.creditLimit - currentCustomer.balance <= 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatPKR(Math.max(0, currentCustomer.creditLimit - currentCustomer.balance))}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: MULTI-ITEM ADDITION PANEL */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2 font-bold">2</span>
                Add Medicine Items to Booking Cart
              </h4>

              {/* Preset Quick Loader Buttons */}
              <div className="flex items-center space-x-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1 hidden sm:inline">Presets:</span>
                <button
                  type="button"
                  onClick={() => handleLoadPreset('Antibiotics')}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-indigo-200 transition-all cursor-pointer"
                >
                  + Antibiotics Pack
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadPreset('PainRelief')}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-emerald-200 transition-all cursor-pointer"
                >
                  + Pain Relief
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadPreset('Gastro')}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-amber-200 transition-all cursor-pointer"
                >
                  + Chronic Care
                </button>
              </div>
            </div>

            {/* Medicine Selector Controls */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search or Select Medicine */}
              <div className="md:col-span-6">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Medicine Item <span className="text-slate-400 font-normal">({filteredWarehouse.length} available)</span>
                </label>
                <select
                  value={selectedMedCode}
                  onChange={(e) => setSelectedMedCode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500"
                >
                  {filteredWarehouse.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.name} &bull; Batch #{w.batch} &bull; Stock: {w.stock} &bull; {formatPKR(w.price)}/unit
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity input */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (Units)</label>
                <div className="flex items-center space-x-1">
                  <input
                    type="number"
                    min="1"
                    max={currentMed?.stock || 99999}
                    value={itemQty}
                    onChange={(e) => setItemQty(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-300 text-xs rounded-xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Add Button */}
              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-md shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <i className="fa-solid fa-cart-plus"></i>
                  <span>Add to Order Cart</span>
                </button>
              </div>
            </div>

            {/* Quick Quantity Shortcuts */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-bold text-[11px]">Quick Qty:</span>
              {[10, 50, 100, 250, 500].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setItemQty(qty)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-all ${
                    itemQty === qty
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  +{qty}
                </button>
              ))}
              {currentMed && (
                <button
                  type="button"
                  onClick={() => setItemQty(currentMed.stock)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer ml-auto"
                >
                  Max Stock ({currentMed.stock})
                </button>
              )}
            </div>

            {/* MULTI-ITEM CART TABLE */}
            <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex justify-between items-center">
                <span className="font-bold text-xs text-slate-700 uppercase">
                  Booking Cart Items ({cart.length})
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="text-rose-600 hover:text-rose-800 text-[11px] font-bold cursor-pointer hover:underline"
                  >
                    <i className="fa-solid fa-trash-can mr-1"></i>Clear Cart
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="p-8 text-center bg-slate-50/50">
                  <div className="w-12 h-12 bg-slate-200/60 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-3">
                    <i className="fa-solid fa-cart-shopping text-xl"></i>
                  </div>
                  <p className="text-xs font-bold text-slate-600">Your order booking cart is empty</p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                    Select a medicine above or use one of the quick preset buttons to build a multi-item purchase order.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-200">
                        <th className="py-2.5 px-4">Item & Code</th>
                        <th className="py-2.5 px-4 text-center">Batch</th>
                        <th className="py-2.5 px-4 text-right">Unit Price</th>
                        <th className="py-2.5 px-4 text-center">Quantity</th>
                        <th className="py-2.5 px-4 text-right">Line Total</th>
                        <th className="py-2.5 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {cart.map((item) => {
                        const lineTotal = item.price * item.qty;
                        return (
                          <tr key={item.code} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-4">
                              <span className="font-bold text-slate-900 block">{item.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{item.code} {item.formula ? `• ${item.formula}` : ''}</span>
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-[11px] text-slate-600">
                              {item.batch}
                            </td>
                            <td className="py-3 px-4 text-right font-semibold text-slate-700">
                              {formatPKR(item.price)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCartQty(item.code, item.qty - 10)}
                                  className="w-6 h-6 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-bold flex items-center justify-center cursor-pointer"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  max={item.stock}
                                  value={item.qty}
                                  onChange={(e) => handleUpdateCartQty(item.code, Number(e.target.value))}
                                  className="w-16 text-center bg-slate-50 border border-slate-300 font-bold text-xs p-1 rounded focus:ring-1 focus:ring-indigo-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCartQty(item.code, item.qty + 10)}
                                  className="w-6 h-6 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 font-bold flex items-center justify-center cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-black text-slate-900">
                              {formatPKR(lineTotal)}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromCart(item.code)}
                                className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                                title="Remove item"
                              >
                                <i className="fa-solid fa-xmark text-sm"></i>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (1 Col) - FINANCIAL SUMMARY, AI AUDIT & CONFIRMATION */}
        <div className="space-y-6">
          {/* ORDER SUMMARY CARD */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center">
              <i className="fa-solid fa-receipt text-indigo-600 mr-2"></i>
              Order Financial Breakdown
            </h4>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Selected Line Items</span>
                <span className="font-bold text-slate-900">{cart.length} Products</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Total Units Booked</span>
                <span className="font-bold text-slate-900">
                  {cart.reduce((a, b) => a + b.qty, 0)} Units
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-900">{formatPKR(subtotal)}</span>
              </div>

              {/* Trade Discount Selector */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-slate-600 font-semibold">Special Trade Discount</label>
                  <select
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Number(e.target.value))}
                    className="bg-slate-50 border border-slate-300 text-xs rounded-lg p-1 font-bold text-indigo-700"
                  >
                    <option value={0}>0% None</option>
                    <option value={3}>3% Volume</option>
                    <option value={5}>5% Special B2B</option>
                    <option value={8}>8% Institutional</option>
                    <option value={10}>10% Bulk Pharma</option>
                  </select>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount Amount ({discountPercent}%)</span>
                    <span>-{formatPKR(discountAmount)}</span>
                  </div>
                )}
              </div>

              {/* GST Estimate Indicator */}
              <div className="pt-2 border-t border-slate-100 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-700 text-[11px]">Est. FBR Sales Tax (18%)</span>
                  <span className="font-bold text-slate-900 text-xs">{formatPKR(estimatedGST)}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Tax will be formally invoiced upon dispatch verification.
                </p>
              </div>

              {/* Net Grand Total */}
              <div className="pt-3 border-t-2 border-slate-200 flex justify-between items-baseline">
                <span className="font-extrabold text-slate-900 text-sm">Net Booking Total</span>
                <span className="font-black text-2xl text-indigo-600">{formatPKR(netTotal)}</span>
              </div>
            </div>

            {/* AI PRE-CHECK BUTTON */}
            <button
              type="button"
              onClick={handleRunAICheck}
              disabled={cart.length === 0}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                cart.length === 0
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              }`}
            >
              <i className="fa-solid fa-shield-halved text-sm"></i>
              <span>Run AI Credit & Stock Pre-Check</span>
            </button>

            {/* AI Analysis Result Card */}
            {aiAnalysis.status !== 'none' && (
              <div
                className={`p-4 rounded-xl text-xs border space-y-2 ${
                  aiAnalysis.status === 'passed'
                    ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                    : aiAnalysis.status === 'warning'
                    ? 'bg-amber-50 text-amber-950 border-amber-200'
                    : 'bg-rose-50 text-rose-950 border-rose-200'
                }`}
              >
                <div className="flex items-center space-x-2 font-bold">
                  <i
                    className={`fa-solid ${
                      aiAnalysis.status === 'passed'
                        ? 'fa-circle-check text-emerald-600'
                        : aiAnalysis.status === 'warning'
                        ? 'fa-triangle-exclamation text-amber-600'
                        : 'fa-circle-xmark text-rose-600'
                    }`}
                  ></i>
                  <span>{aiAnalysis.message}</span>
                </div>
                <ul className="space-y-1 text-[11px] list-disc list-inside opacity-90 pl-1">
                  {aiAnalysis.details.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* PRIMARY ORDER BOOKING CTA */}
            <button
              type="button"
              onClick={handleConfirmOrderBooking}
              disabled={cart.length === 0}
              className={`w-full py-3.5 px-6 rounded-xl text-xs font-extrabold text-white shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                cart.length === 0
                  ? 'bg-slate-300 shadow-none cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30'
              }`}
            >
              <i className="fa-solid fa-check-double text-sm"></i>
              <span>Confirm Purchase Order Booking</span>
            </button>
          </div>

          {/* RECENT BOOKINGS SUMMARY */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h5 className="font-bold text-slate-800 text-xs flex justify-between items-center">
              <span>Recent Booked Orders</span>
              <span className="text-[10px] text-indigo-600 font-bold">{recentOrders.length} Total</span>
            </h5>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {recentOrders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex justify-between items-center text-xs transition-colors"
                >
                  <div>
                    <span className="font-bold text-indigo-600 block">{ord.id}</span>
                    <span className="text-slate-800 font-semibold text-[11px] block truncate max-w-[140px]">{ord.client}</span>
                    <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">{ord.items || 'Standard Order'}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 block">{formatPKR(ord.total)}</span>
                    <button
                      type="button"
                      onClick={() => setPreviewOrder(ord)}
                      className="text-[10px] font-bold text-indigo-600 hover:underline mt-1 cursor-pointer"
                    >
                      PDF &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
