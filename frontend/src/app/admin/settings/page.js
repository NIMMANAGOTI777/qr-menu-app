'use client';

import React, { useState } from 'react';
import { useAdmin } from '../layout';
import { Activity, ShieldCheck, Cpu, Terminal, Check } from 'lucide-react';

export default function AdminSettings() {
  const [saveSuccess, setSaveSuccess] = useState(false);

  const mockAuditLogs = [
    { time: "2026-06-12 14:15:02", action: "Tenant Approval", desc: "Approved Starbucks Elite subscription", user: "Admin (Auto)" },
    { time: "2026-06-12 11:10:45", action: "Billing Event", desc: "Stripe payout successful for QR Cafe", user: "Stripe Webhook" },
    { time: "2026-06-12 09:30:12", action: "Settings Update", desc: "Modified Starter Tier plan pricing parameter", user: "Super Admin" },
    { time: "2026-06-11 18:24:00", action: "System Audit", desc: "Automatic database schema backup completed", user: "System Cron" }
  ];

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-white">System Settings & Audit Log</h2>
        <p className="text-xs text-slate-500 font-medium">Platform parameters, webhook status alerts, and database logs.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Settings options */}
        <div className="xl:col-span-1 bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-200">System Parameters</h3>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-slate-350 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Platform Commission Fee (%)</label>
              <input 
                type="number" 
                defaultValue="2.5"
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Default Trial Duration (Days)</label>
              <input 
                type="number" 
                defaultValue="14"
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Stripe Gateway Mode</label>
              <select className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500 font-bold">
                <option value="test">Test Mode (Simulation)</option>
                <option value="live">Live Production (API active)</option>
              </select>
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
            >
              {saveSuccess ? <Check className="w-4.5 h-4.5" /> : <ShieldCheck className="w-4.5 h-4.5" />}
              <span>{saveSuccess ? 'Parameters Saved!' : 'Save System Settings'}</span>
            </button>
          </form>
        </div>

        {/* Audit Trails logs */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-200">Security Audit Trail</h3>
              <span className="flex items-center gap-1 text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5 text-slate-500" /> Webhook active
              </span>
            </div>

            <div className="space-y-3">
              {mockAuditLogs.map((log, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-xs space-y-1.5 hover:border-slate-800 transition-colors">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-450 uppercase tracking-wider font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                    <span className="text-slate-550 font-medium">{log.time}</span>
                  </div>
                  <p className="text-slate-300 font-medium">{log.desc}</p>
                  <span className="text-[9px] text-slate-500 block font-semibold">User: {log.user}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            <span>Database Status: Connected (PostgreSQL Mock)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
