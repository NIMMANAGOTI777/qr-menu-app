'use client';

import React, { useState } from 'react';
import { useApp } from '../layout';
import { ShoppingBag, ArrowLeft, Trash2, ShieldAlert, CreditCard, Sparkles, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/utils/api';

export default function CustomerCart() {
  const { cart, addToCart, removeFromCart, clearCart, tableNo, updateTable, addOrder, restaurant, restaurantSlug } = useApp();
  const router = useRouter();

  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Stripe');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const cartTotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  const tax = parseFloat((cartTotal * 0.08).toFixed(2));
  const finalTotal = parseFloat((cartTotal + tax).toFixed(2));

  const tables = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'];

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsPlacingOrder(true);

    try {
      // Create order in backend/local state
      const order = await api.createOrder(restaurant.id, tableNo, cart);
      
      // Save order context
      addOrder(order);
      setPlacedOrder(order);
      
      // Clear cart
      clearCart();
      setOrderSuccess(true);
      
      // Automatically redirect to tracking page after 2 seconds
      setTimeout(() => {
        router.push(`/r/${restaurantSlug}/orders?activeId=${order.id}`);
      }, 2000);
    } catch (e) {
      console.error(e);
      alert('Failed to place order. Please check backend connection.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950 text-slate-100 font-sans text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6 animate-bounce">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-black tracking-tight text-white mb-2">Order Confirmed!</h2>
        <p className="text-slate-400 text-sm max-w-xs mb-4">
          Your order has been sent to the kitchen at <strong className="text-slate-200">{tableNo}</strong>.
        </p>
        <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-amber-500">
          Order ID: {placedOrder?.id}
        </div>
        <p className="text-slate-500 text-[10px] mt-8 animate-pulse">Redirecting to Live Tracker...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-900 sticky top-0 z-30 flex items-center gap-3 shrink-0">
        <button 
          onClick={() => router.push(`/r/${restaurantSlug}/menu`)}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="text-base font-black text-white uppercase tracking-wider">Checkout Cart</h2>
      </div>

      {cart.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-slate-500">
          <ShoppingBag className="w-12 h-12 text-slate-700 mb-3" />
          <p className="text-sm font-semibold">Your cart is empty.</p>
          <p className="text-xs mt-1 mb-6">Scan the menu to add some food!</p>
          <button 
            onClick={() => router.push(`/r/${restaurantSlug}/menu`)}
            className="px-6 py-2.5 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs"
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          {/* Scrollable Cart Details */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Cart Items list */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                <span>Selected Items</span>
                <button 
                  onClick={clearCart}
                  className="flex items-center gap-1 text-slate-600 hover:text-rose-500 font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              </div>
              <div className="space-y-2.5">
                {cart.map((item) => (
                  <div 
                    key={item.id}
                    className="flex items-center justify-between bg-slate-900/40 border border-slate-900 p-3 rounded-2xl"
                  >
                    <div className="min-w-0 pr-2">
                      <h4 className="text-xs font-bold text-slate-200 truncate">{item.name}</h4>
                      <span className="text-[10px] text-amber-500/80 font-semibold">${item.price} each</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 font-black text-sm flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="text-xs font-extrabold text-slate-200 min-w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => addToCart(item)}
                        className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 font-black text-sm flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Number Selector */}
            <div className="space-y-2.5">
              <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Select Your Table</h3>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {tables.map((tbl) => (
                  <button
                    key={tbl}
                    onClick={() => updateTable(tbl)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 border transition-all ${tableNo === tbl ? 'bg-amber-500 text-slate-950 border-amber-500' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                  >
                    {tbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Special Instructions */}
            <div className="space-y-2">
              <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Kitchen Notes / Requests</h3>
              <textarea
                placeholder="e.g. Extra spicy, dressing on the side, no onions..."
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-900 text-slate-200 placeholder-slate-600 p-3 rounded-2xl text-xs focus:outline-none focus:border-amber-500/30"
              />
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Payment Method</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Stripe')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl border text-xs font-bold transition-all ${paymentMethod === 'Stripe' ? 'bg-slate-900 border-violet-500 text-violet-400' : 'bg-slate-900/40 border-slate-900 text-slate-500'}`}
                >
                  <CreditCard className="w-4 h-4 text-violet-400" />
                  <span>Pay with Stripe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Razorpay')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl border text-xs font-bold transition-all ${paymentMethod === 'Razorpay' ? 'bg-slate-900 border-sky-500 text-sky-400' : 'bg-slate-900/40 border-slate-900 text-slate-500'}`}
                >
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>Razorpay Checkout</span>
                </button>
              </div>
            </div>

            {/* Order Price calculation */}
            <div className="bg-slate-900/30 border border-slate-900 p-4 rounded-2xl space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Items Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Taxes & Fees (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="w-full h-px bg-slate-900 my-1" />
              <div className="flex justify-between text-sm font-black text-white">
                <span>Amount to Pay</span>
                <span className="text-amber-500">${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Place Order CTA Bar */}
          <div className="p-4 bg-slate-950 border-t border-slate-900/60 sticky bottom-0 z-10 shrink-0">
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder}
              className="w-full py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-850 disabled:text-slate-500 text-slate-950 font-black rounded-2xl text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/10 active:scale-98"
            >
              {isPlacingOrder ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <span>Confirm & Pay ${finalTotal.toFixed(2)}</span>
              )}
            </button>
            <div className="flex items-center justify-center gap-1.5 mt-2.5 text-[10px] text-slate-600">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-600" /> Secure SSL Multi-Tenant Checkout
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
