'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { DollarSign, ShoppingBag, Clock, Users, ArrowUpRight, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function PortalDashboard() {
  const { selectedRestaurant } = usePortal();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getPortalDashboard(selectedRestaurant);
        setStats(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [selectedRestaurant]);

  // Mock revenue chart data (e.g. last 7 days)
  const chartData = [
    { day: 'Mon', revenue: 145 },
    { day: 'Tue', revenue: 198 },
    { day: 'Wed', revenue: 220 },
    { day: 'Thu', revenue: 180 },
    { day: 'Fri', revenue: 290 },
    { day: 'Sat', revenue: 420 },
    { day: 'Sun', revenue: stats?.revenueToday || 380 }
  ];

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const metricCards = [
    { label: "Today's Revenue", value: `$${stats?.revenueToday.toFixed(2) || '0.00'}`, icon: DollarSign, color: "text-emerald-400 bg-emerald-500/10" },
    { label: "Orders Today", value: stats?.ordersTodayCount || 0, icon: ShoppingBag, color: "text-violet-400 bg-violet-500/10" },
    { label: "Pending Orders", value: stats?.pendingOrdersCount || 0, icon: Clock, color: "text-amber-450 bg-amber-500/10" },
    { label: "Customer Count", value: stats?.customerCountToday || 0, icon: Users, color: "text-sky-400 bg-sky-500/10" }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-white">Manager Dashboard</h2>
          <p className="text-xs text-slate-500">Real-time operational summary & business tracking metrics.</p>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {metricCards.map((card) => {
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

      {/* Charts & Top Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black text-slate-200">Revenue Weekly Trend</h3>
              <p className="text-[10px] text-slate-500">Compare daily total checkouts in USD.</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4%</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                  itemStyle={{ color: '#a78bfa', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  dot={{ r: 4, stroke: '#c084fc', fill: '#0f172a' }}
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Items Progress */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-200 mb-6">Top Selling Items</h3>
            <div className="space-y-4">
              {stats?.topSellingItems.map((item, idx) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{item.name}</span>
                    <span className="text-violet-400">{item.quantity} sold</span>
                  </div>
                  {/* Custom progress bar */}
                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 rounded-full" 
                      style={{ width: `${Math.min(100, (item.quantity / 20) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            <span>Powered by AI analytics</span>
            <span className="text-violet-400 flex items-center gap-0.5 hover:underline cursor-pointer">
              Full details <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
