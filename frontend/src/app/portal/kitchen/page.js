'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { ChefHat, Flame, AlertCircle, CheckCircle, RefreshCcw } from 'lucide-react';

export default function KitchenScreen() {
  const { orders, setOrders } = usePortal();
  const [now, setNow] = useState(Date.now());

  // Update timers every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter only orders that are in kitchen queue (PENDING, ACCEPTED, PREPARING, READY)
  const kitchenOrders = orders.filter(o => {
    const status = String(o.status).toUpperCase();
    return status === 'PENDING' || status === 'ACCEPTED' || status === 'PREPARING' || status === 'READY';
  });

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, newStatus);
      if (updated) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch(e) {
      console.error(e);
    }
  };

  // Helper to format order elapsed time
  const getElapsedSeconds = (createdAtStr) => {
    const created = new Date(createdAtStr).getTime();
    return Math.floor((now - created) / 1000);
  };

  const formatElapsed = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(m)}:${pad(s)}`;
  };

  // Alert level styling based on elapsed cooking time
  const getTimerStyle = (seconds) => {
    if (seconds > 600) { // Over 10 mins
      return 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse';
    } else if (seconds > 300) { // Over 5 mins
      return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
    }
    return 'bg-slate-950 border border-slate-800 text-slate-400';
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 p-6 flex flex-col space-y-6">
      {/* Top bar */}
      <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-2xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
            <ChefHat className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h2 className="text-base font-black text-white uppercase tracking-wider">Kitchen Ticket Monitor</h2>
            <p className="text-[10px] text-slate-500 font-mono">LIVE TICKET BOARD • NO REFRESH NEEDED</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] bg-slate-950 border border-slate-850 text-slate-400 font-bold px-3 py-1.5 rounded-lg">
            Active Tickets: {kitchenOrders.length}
          </span>
        </div>
      </div>

      {/* Grid of tickets */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 content-start overflow-y-auto">
        {kitchenOrders.length === 0 ? (
          <div className="col-span-full h-96 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-900 rounded-3xl">
            <CheckCircle className="w-12 h-12 text-emerald-500/50 mb-3" />
            <p className="text-sm font-semibold">Kitchen Queue Cleared!</p>
            <p className="text-xs mt-1">Waiting for customer orders...</p>
          </div>
        ) : (
          kitchenOrders.map((order) => {
            const elapsed = getElapsedSeconds(order.createdAt);
            const isLate = elapsed > 600;
            const statusUpper = String(order.status).toUpperCase();
            return (
              <div 
                key={order.id} 
                className={`bg-slate-900 border rounded-3xl flex flex-col justify-between overflow-hidden shadow-2xl transition-all ${isLate ? 'border-rose-500/40 shadow-rose-950/10' : 'border-slate-850'}`}
              >
                {/* Card Header */}
                <div className="bg-slate-950 p-4 border-b border-slate-900 flex justify-between items-center">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-black text-white">Order #{order.orderNumber || order.id.slice(0, 5)}</h3>
                    <span className="text-xs text-amber-500 font-bold block">{order.tableNo}</span>
                    <span className="text-[9px] text-slate-500 block">ID: {order.id}</span>
                  </div>
                  <div className={`px-2.5 py-1 rounded text-[10px] font-black font-mono flex items-center gap-1 ${getTimerStyle(elapsed)}`}>
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{formatElapsed(elapsed)}</span>
                  </div>
                </div>

                {/* Card Items */}
                <div className="p-5 flex-1 space-y-3">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-start text-sm font-extrabold text-slate-200">
                      <span>{it.quantity}x {it.name}</span>
                    </div>
                  ))}
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-slate-950/60 border-t border-slate-900 flex gap-2">
                  {statusUpper === 'PENDING' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'ACCEPTED')}
                      className="w-full py-2.5 bg-violet-600 hover:bg-violet-750 text-white font-black text-[11px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5"
                    >
                      Accept
                    </button>
                  )}
                  {statusUpper === 'ACCEPTED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Flame className="w-4 h-4 fill-slate-950" /> Preparing
                    </button>
                  )}
                  {statusUpper === 'PREPARING' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'READY')}
                      className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4 fill-slate-950" /> Ready
                    </button>
                  )}
                  {statusUpper === 'READY' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4 fill-slate-950" /> Served
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
