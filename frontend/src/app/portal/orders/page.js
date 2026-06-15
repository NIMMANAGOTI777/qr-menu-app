'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { ShoppingBag, Clock, Table, Trash2, CheckCircle2, ChevronRight } from 'lucide-react';

export default function PortalOrders() {
  const { orders, setOrders, selectedRestaurant } = usePortal();
  const [statusFilter, setStatusFilter] = useState('all');
  const [tableFilter, setTableFilter] = useState('all');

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

  // Extract unique table numbers from orders
  const uniqueTables = [...new Set(orders.map(o => o.tableNo))];

  // Filtering logic
  const filteredOrders = orders.filter(o => {
    const statusUpper = String(o.status).toUpperCase();
    const matchesStatus = statusFilter === 'all' || statusUpper === statusFilter;
    const matchesTable = tableFilter === 'all' || o.tableNo === tableFilter;
    return matchesStatus && matchesTable;
  });

  const getStatusColor = (status) => {
    const upper = String(status).toUpperCase();
    switch (upper) {
      case 'PENDING': return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'ACCEPTED': return 'bg-violet-500/10 text-violet-400 border border-violet-500/20';
      case 'PREPARING':
      case 'PROCESSING': return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
      case 'READY': return 'bg-sky-500/10 text-sky-500 border border-sky-500/20';
      case 'SERVED':
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      default: return 'bg-slate-900 text-slate-400';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-xl font-black text-white">Incoming Order Queue</h2>
        <p className="text-xs text-slate-500 font-medium">Manage tables orders, kitchen operations, and checkout logs.</p>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-900 p-4 border border-slate-800 rounded-2xl">
        <div className="space-y-1.5 shrink-0">
          <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Filter Status</label>
          <div className="flex items-center gap-1.5">
            {['all', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${statusFilter === st ? 'bg-violet-600 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400'}`}
              >
                {st === 'all' ? 'All Queue' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Filter Table</label>
          <select 
            value={tableFilter} 
            onChange={(e) => setTableFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded focus:outline-none focus:border-violet-500 font-bold"
          >
            <option value="all">All Tables</option>
            {uniqueTables.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-500">
            <ShoppingBag className="w-10 h-10 text-slate-800 mx-auto mb-2" />
            <p className="text-sm font-semibold">No orders matching the filter.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const statusUpper = String(order.status).toUpperCase();
            return (
              <div 
                key={order.id} 
                className="bg-slate-900 border border-slate-855 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-750 transition-colors shadow-md"
              >
                {/* Order Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black text-slate-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded">
                        {order.orderNumber ? `#${order.orderNumber}` : order.id.slice(0, 5)}
                      </span>
                      <span className="text-xs font-bold text-slate-200 flex items-center gap-1">
                        <Table className="w-3.5 h-3.5 text-slate-500" /> {order.tableNo}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                {/* Items List */}
                <div className="bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-xl space-y-1.5">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs font-medium">
                      <span className="text-slate-350">{it.quantity}x {it.name}</span>
                      <span className="text-slate-400">${(it.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="w-full h-px bg-slate-800 my-1" />
                  <div className="flex justify-between text-xs font-black text-slate-200">
                    <span>Total Due</span>
                    <span className="text-amber-500">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Quick Operation Actions */}
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-end gap-2 w-full text-center">
                  {statusUpper === 'PENDING' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'ACCEPTED')}
                      className="w-full py-2 bg-violet-600 hover:bg-violet-750 text-white font-black text-[10px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1"
                    >
                      Accept Order <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {statusUpper === 'ACCEPTED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1"
                    >
                      Start Cooking <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {statusUpper === 'PREPARING' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'READY')}
                      className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1"
                    >
                      Ready for Pickup <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {statusUpper === 'READY' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                      className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-[10px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1"
                    >
                      Complete & Serve <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {statusUpper === 'SERVED' && (
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Order Served & Billed
                    </span>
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
