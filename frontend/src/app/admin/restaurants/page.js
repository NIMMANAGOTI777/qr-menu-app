'use client';

import React from 'react';
import { useAdmin } from '../layout';
import { api } from '@/utils/api';
import { Store, ShieldAlert, Check, Ban } from 'lucide-react';

export default function AdminRestaurants() {
  const { restaurants, setRestaurants } = useAdmin();

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await api.updateAdminRestaurantStatus(id, newStatus);
      if (res) {
        setRestaurants(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-white">Platform Tenant Directory</h2>
        <p className="text-xs text-slate-500 font-medium">Moderate customer cafes, suspend contracts, and approve listings.</p>
      </div>

      {/* Grid of Tenants */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {restaurants.map((rest) => (
          <div key={rest.id} className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:border-slate-800 transition-colors">
            {/* Header info */}
            <div className="flex gap-4">
              <img src={rest.logo} alt={rest.name} className="w-16 h-16 rounded-xl object-cover border border-slate-800 shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-black text-slate-200 truncate">{rest.name}</h3>
                <p className="text-[10px] text-slate-500 font-medium font-mono mt-0.5">SLUG: {rest.slug}</p>
                <div className="flex gap-2.5 pt-2">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${rest.status === 'Open' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                    {rest.status === 'Open' ? 'Open / Approved' : 'Suspended'}
                  </span>
                </div>
              </div>
            </div>

            {/* Platform Controls */}
            <div className="pt-3 border-t border-slate-850 flex items-center justify-end gap-2.5">
              {rest.status === 'Open' ? (
                <button
                  onClick={() => handleUpdateStatus(rest.id, 'Suspended')}
                  className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/20 font-bold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all"
                >
                  <Ban className="w-3.5 h-3.5" /> Suspend Tenant
                </button>
              ) : (
                <button
                  onClick={() => handleUpdateStatus(rest.id, 'Open')}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all"
                >
                  <Check className="w-3.5 h-3.5" /> Approve Tenant
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
