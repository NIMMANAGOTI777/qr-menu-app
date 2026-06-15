'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useApp } from '../layout';
import { ClipboardList, Clock, CheckCircle, Flame, Gift, ArrowRight } from 'lucide-react';
import { api } from '@/utils/api';
import { useSearchParams } from 'next/navigation';
import { io } from 'socket.io-client';

function OrdersContent() {
  const { orders, restaurant } = useApp();
  const searchParams = useSearchParams();
  
  const [activeOrder, setActiveOrder] = useState(null);
  const [liveStatus, setLiveStatus] = useState('');

  // Extract activeId from query params
  const activeId = searchParams.get('activeId');

  useEffect(() => {
    let orderToTrack = null;
    if (activeId) {
      orderToTrack = orders.find(o => o.id === activeId);
    } else if (orders.length > 0) {
      orderToTrack = orders[0]; // Track most recent order by default
    }

    if (orderToTrack) {
      setActiveOrder(orderToTrack);
      setLiveStatus(orderToTrack.status);
    }
  }, [activeId, orders]);

  // Socket.IO Listener for active order
  useEffect(() => {
    if (!activeOrder) return;

    const backendUrl = api.getBackendUrl();
    const socket = io(backendUrl, { transports: ['websocket', 'polling'] });

    socket.emit('join_order', activeOrder.id);

    const syncToLocal = (updatedOrder) => {
      try {
        const stored = localStorage.getItem('qr_orders');
        if (stored) {
          const storedOrders = JSON.parse(stored);
          const updated = storedOrders.map(o => o.id === updatedOrder.id ? { ...o, status: updatedOrder.status } : o);
          localStorage.setItem('qr_orders', JSON.stringify(updated));
        }
      } catch (e) {}
    };

    const handleStatusUpdate = (updatedOrder) => {
      console.log('Realtime order update:', updatedOrder);
      if (updatedOrder.id === activeOrder.id) {
        setLiveStatus(updatedOrder.status);
        syncToLocal(updatedOrder);
      }
    };

    socket.on('order_status_updated', handleStatusUpdate);
    socket.on('ORDER_ACCEPTED', handleStatusUpdate);
    socket.on('ORDER_PREPARING', handleStatusUpdate);
    socket.on('ORDER_READY', handleStatusUpdate);
    socket.on('ORDER_SERVED', handleStatusUpdate);

    // Simulated Auto Progress (in case backend isn't running)
    const mockProgressTimer = setInterval(async () => {
      // Fetch latest from API/local fallback to check status changes
      const latest = await api.getOrder(activeOrder.id);
      if (latest && latest.status !== liveStatus) {
        setLiveStatus(latest.status);
      }
    }, 4000);

    return () => {
      socket.disconnect();
      clearInterval(mockProgressTimer);
    };
  }, [activeOrder, liveStatus]);

  // Timeline Step calculation
  const statusSteps = [
    { key: 'PENDING', label: 'Order Sent', desc: 'Received by kitchen', icon: ClipboardList, color: 'text-amber-500 bg-amber-500/10' },
    { key: 'PREPARING', label: 'Cooking', desc: 'Chef is preparing your meal', icon: Flame, color: 'text-orange-500 bg-orange-500/10' },
    { key: 'READY', label: 'Food Ready', desc: 'Waiting for waiter pickup', icon: Gift, color: 'text-sky-500 bg-sky-500/10' },
    { key: 'SERVED', label: 'Served', desc: 'Enjoy your meal!', icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
  ];

  const getStepIndex = (status) => {
    const upper = String(status).toUpperCase();
    if (upper === 'PENDING' || upper === 'ACCEPTED') return 0;
    if (upper === 'PREPARING' || upper === 'PROCESSING') return 1;
    if (upper === 'READY') return 2;
    if (upper === 'SERVED' || upper === 'COMPLETED') return 3;
    return 0;
  };

  const currentStepIdx = getStepIndex(liveStatus);

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-900 sticky top-0 z-30 shrink-0">
        <h2 className="text-base font-black text-white uppercase tracking-wider">My Orders</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 pb-20">
        {activeOrder ? (
          <>
            {/* Live Tracking Card */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-3xl p-5 space-y-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full" />
              
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-md">
                    LIVE TRACKING
                  </span>
                  <h3 className="text-sm font-black text-slate-100 mt-2">
                    Order {activeOrder.id} • {activeOrder.tableNo}
                  </h3>
                </div>
                <div className="flex items-center gap-1 text-slate-500 text-[10px] font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{new Date(activeOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {/* Ordered Items summary list */}
              <div className="bg-slate-950/40 border border-slate-900 p-3 rounded-2xl">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Order summary</span>
                <div className="space-y-1.5">
                  {activeOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between text-xs text-slate-400 font-medium">
                      <span>{it.quantity}x {it.name}</span>
                      <span>${(it.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Timeline UI */}
              <div className="relative pl-6 space-y-6 mt-4">
                {/* Visual Connector Line */}
                <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-900" />
                <div 
                  className="absolute left-2.5 top-2 w-0.5 bg-gradient-to-b from-amber-500 to-emerald-500 transition-all duration-700" 
                  style={{ height: `${(currentStepIdx / (statusSteps.length - 1)) * 90}%` }}
                />

                {statusSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isPast = idx <= currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  
                  return (
                    <div key={step.key} className="relative flex gap-4 items-start">
                      {/* Timeline Node dot */}
                      <div className={`absolute -left-[23px] w-5 h-5 rounded-full flex items-center justify-center border z-10 transition-all ${isPast ? 'bg-slate-950 border-amber-500 scale-110 shadow-lg shadow-amber-500/10' : 'bg-slate-950 border-slate-900'}`}>
                        <div className={`w-2 h-2 rounded-full ${isPast ? 'bg-amber-500 animate-pulse' : 'bg-slate-900'}`} />
                      </div>

                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-slate-900/60 ${isPast ? step.color : 'text-slate-600 bg-slate-900/20'}`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      <div>
                        <h4 className={`text-xs font-bold transition-colors ${isPast ? 'text-slate-100' : 'text-slate-600'} ${isCurrent ? 'text-amber-500' : ''}`}>
                          {step.label}
                        </h4>
                        <p className={`text-[10px] mt-0.5 leading-relaxed transition-colors ${isPast ? 'text-slate-400' : 'text-slate-700'}`}>
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <ClipboardList className="w-10 h-10 text-slate-800 mx-auto mb-2" />
            <p className="text-sm font-semibold">No active orders found.</p>
            <p className="text-xs mt-1">Once you order, they will appear here!</p>
          </div>
        )}

        {/* Historic Orders */}
        {orders.length > 1 && (
          <div className="space-y-3 pt-4 border-t border-slate-900">
            <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Past Orders</h3>
            <div className="space-y-2.5">
              {orders.slice(1).map((ord) => (
                <button 
                  key={ord.id}
                  onClick={() => setActiveOrder(ord)}
                  className="w-full text-left bg-slate-900/30 border border-slate-900 p-3.5 rounded-2xl flex items-center justify-between hover:border-slate-800 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-300 truncate">Order {ord.id} • {ord.tableNo}</p>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                      {ord.items.length} {ord.items.length === 1 ? 'item' : 'items'} • ${ord.total.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-md">
                      {ord.status}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerOrders() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <OrdersContent />
    </Suspense>
  );
}
