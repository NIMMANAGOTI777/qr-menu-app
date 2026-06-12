'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  ShieldAlert, 
  Store, 
  Layers, 
  CreditCard, 
  Settings, 
  TrendingUp, 
  Activity 
} from 'lucide-react';
import { api } from '@/utils/api';

const AdminContext = createContext();

export function useAdmin() {
  return useContext(AdminContext);
}

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [stats, setStats] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const statsData = await api.getAdminDashboard();
      setStats(statsData);

      const restsList = await api.getAdminRestaurants();
      setRestaurants(restsList);

      const plansList = await api.getAdminPlans();
      setPlans(plansList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const navItems = [
    { label: 'Admin Dashboard', path: '/admin/dashboard', icon: ShieldAlert },
    { label: 'Manage Tenants', path: '/admin/restaurants', icon: Store },
    { label: 'SaaS Plans', path: '/admin/plans', icon: Layers },
    { label: 'Platform Payments', path: '/admin/payments', icon: CreditCard },
    { label: 'System Settings', path: '/admin/settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AdminContext.Provider value={{
      stats,
      setStats,
      restaurants,
      setRestaurants,
      plans,
      setPlans,
      reloadAdminData: loadData
    }}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        {/* Top Header Bar */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-emerald-500 flex items-center justify-center font-bold">
              SA
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider uppercase bg-gradient-to-r from-emerald-400 to-emerald-200 bg-clip-text text-transparent">
                Super Admin Panel
              </h1>
              <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Multi-Tenant Platform Owner</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-950 border border-slate-850 text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">
              <Activity className="w-3.5 h-3.5" />
              <span>System Health: Optimal</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Navigation */}
          <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider px-3 block mb-3">ADMIN CONSOLE</span>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${isActive ? 'bg-emerald-600/10 border-l-2 border-emerald-500 text-emerald-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-emerald-400">
                SA
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-slate-200 truncate">Super Admin Owner</p>
                <p className="text-[9px] text-slate-500 font-medium">Console Level Access</p>
              </div>
            </div>
          </aside>

          {/* Page Content Panel */}
          <main className="flex-1 overflow-y-auto bg-slate-950/40 relative">
            {children}
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}
