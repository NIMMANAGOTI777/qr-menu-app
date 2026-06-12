'use client';

import React from 'react';
import { useApp } from '../layout';
import { User, Phone, MapPin, Coffee, ClipboardList, Shield, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function CustomerProfile() {
  const { tableNo, updateTable, orders, restaurantSlug } = useApp();
  const router = useRouter();

  const handleLogout = () => {
    // Clear stored local storage values for simulation refresh
    localStorage.removeItem(`cart_${restaurantSlug}`);
    localStorage.removeItem(`table_${restaurantSlug}`);
    localStorage.removeItem(`qr_orders`);
    window.location.reload();
  };

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-900 sticky top-0 z-30 shrink-0">
        <h2 className="text-base font-black text-white uppercase tracking-wider">My Profile</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {/* User Card */}
        <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-100">Guest Customer</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Session ID: #guest-session-394</p>
          </div>
        </div>

        {/* Mappings / Details */}
        <div className="space-y-3">
          <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Session Details</h3>
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl divide-y divide-slate-900/80 overflow-hidden">
            <div className="p-3.5 flex justify-between items-center text-xs">
              <div className="flex items-center gap-2.5 text-slate-400 font-medium">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>Current Table Mapping</span>
              </div>
              <span className="font-extrabold text-amber-500">{tableNo}</span>
            </div>
            
            <div className="p-3.5 flex justify-between items-center text-xs">
              <div className="flex items-center gap-2.5 text-slate-400 font-medium">
                <ClipboardList className="w-4 h-4 text-slate-500" />
                <span>Active Orders</span>
              </div>
              <span className="font-extrabold text-slate-200">{orders.filter(o => o.status !== 'Completed').length}</span>
            </div>

            <div className="p-3.5 flex justify-between items-center text-xs">
              <div className="flex items-center gap-2.5 text-slate-400 font-medium">
                <Coffee className="w-4 h-4 text-slate-500" />
                <span>Total Orders Placed</span>
              </div>
              <span className="font-extrabold text-slate-200">{orders.length}</span>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="space-y-3">
          <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Privacy & Compliance</h3>
          <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-4 flex gap-3">
            <Shield className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-500 leading-relaxed">
              We encrypt all local table order logs and checkout sessions. This portal has zero connection to restaurant business admin panels, subscription systems, or database schemas.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleLogout}
          className="w-full py-3.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors active:scale-98"
        >
          <LogOut className="w-4 h-4" /> Reset Local Simulator Session
        </button>
      </div>
    </div>
  );
}
