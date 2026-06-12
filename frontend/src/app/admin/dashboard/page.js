'use client';

import React from 'react';
import { useAdmin } from '../layout';
import { ShieldCheck, Store, Layers, CreditCard, Activity, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const { stats, restaurants, plans } = useAdmin();

  // Mock tenant signup chart data
  const tenantGrowth = [
    { month: 'Jan', count: 12 },
    { month: 'Feb', count: 15 },
    { month: 'Mar', count: 19 },
    { month: 'Apr', count: 24 },
    { month: 'May', count: 28 },
    { month: 'Jun', count: restaurants.length }
  ];

  const adminMetrics = [
    { label: 'Platform Revenue (MRR)', value: `$${stats?.totalRevenue || 0}`, icon: CreditCard, color: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Active Restaurants', value: restaurants.length, icon: Store, color: 'text-sky-400 bg-sky-500/10' },
    { label: 'Subscription Plans', value: plans.length, icon: Layers, color: 'text-amber-400 bg-amber-500/10' },
    { label: 'System Logs Health', value: '100% OK', icon: Activity, color: 'text-violet-400 bg-violet-500/10' }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-white">SaaS Platform Health</h2>
        <p className="text-xs text-slate-500 font-medium">Platform-wide multi-tenant registration statistics and billing audits.</p>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {adminMetrics.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">{card.label}</span>
                <span className="text-2xl font-black text-slate-100">{card.value}</span>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Growth Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tenant Growth */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
          <div>
            <h3 className="text-sm font-black text-slate-200">Registered Cafe Growth</h3>
            <p className="text-[10px] text-slate-500">Cumulative sign-ups on the platform per month.</p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tenantGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                  itemStyle={{ color: '#10b981', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Tenant Status Logs */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-200 mb-4 font-sans uppercase tracking-wider text-slate-350">Recent Tenant Registry</h3>
            <div className="space-y-3">
              {restaurants.map((rest) => (
                <div key={rest.id} className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-300 truncate">{rest.name}</p>
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">{rest.slug}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${rest.status === 'Open' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {rest.status === 'Open' ? 'Active' : 'Suspended'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            <span>Enterprise tenant logs</span>
          </div>
        </div>
      </div>
    </div>
  );
}
