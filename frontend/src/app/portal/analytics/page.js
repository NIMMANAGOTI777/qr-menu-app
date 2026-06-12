'use client';

import React from 'react';
import { usePortal } from '../layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sparkles, Calendar, TrendingUp } from 'lucide-react';

export default function PortalAnalytics() {
  const { selectedRestaurant } = usePortal();

  // Seeded hourly traffic data (mocked)
  const peakHoursData = [
    { hour: '11 AM', orders: 12 },
    { hour: '12 PM', orders: 45 },
    { hour: '1 PM', orders: 52 },
    { hour: '2 PM', orders: 18 },
    { hour: '3 PM', orders: 8 },
    { hour: '4 PM', orders: 15 },
    { hour: '5 PM', orders: 38 },
    { hour: '6 PM', orders: 62 },
    { hour: '7 PM', orders: 75 },
    { hour: '8 PM', orders: 48 },
    { hour: '9 PM', orders: 20 }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-white">Advanced Analytics Insights</h2>
          <p className="text-xs text-slate-500 font-medium">Business intelligence metrics, peak operational traffic, and customer analytics.</p>
        </div>
      </div>

      {/* Grid of conversion widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Customer Conversion Rate</span>
          <span className="text-3xl font-black text-slate-100">84.2%</span>
          <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +3.2% vs last week
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Returning Customers</span>
          <span className="text-3xl font-black text-slate-100">38.7%</span>
          <p className="text-[10px] text-slate-500">Industry average: 25.0%</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Average Order Value</span>
          <span className="text-3xl font-black text-slate-100">$21.40</span>
          <p className="text-[10px] text-slate-500">Based on last 100 table scans</p>
        </div>
      </div>

      {/* Peak Hours Chart */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-200">Hourly Order Traffic Index</h3>
          <p className="text-[10px] text-slate-500">Peak hours load chart representing volume counts.</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={peakHoursData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                itemStyle={{ color: '#8b5cf6', fontSize: '12px' }}
              />
              <Bar dataKey="orders" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
