'use client';

import React from 'react';
import Link from 'next/link';
import { Smartphone, LayoutDashboard, ShieldCheck, ArrowRight, Coffee, Sparkles, AlertTriangle } from 'lucide-react';

export default function PlatformHub() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Premium Ambient Background Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-3xl -z-10" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Coffee className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-amber-400 to-amber-200 bg-clip-text text-transparent">
              QR CAFE
            </h1>
            <p className="text-[10px] text-amber-500/80 tracking-widest font-mono uppercase">Multi-Tenant SaaS</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Restructured SaaS Platform</span>
        </div>
      </header>

      {/* Hero Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 flex flex-col items-center justify-center gap-10">
        <div className="text-center max-w-3xl space-y-4">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold tracking-wider uppercase">
            Product Architecture Separation
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            SaaS Decoupling & Experience Redesign
          </h2>
          <p className="text-slate-400 text-base md:text-lg leading-relaxed">
            We have fully separated the mixed experiences of customers, managers, and admin owners into 
            three distinct application layouts. Try them below in local simulation.
          </p>
        </div>

        {/* Portal Entry Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          {/* Customer Ordering App */}
          <div className="group relative rounded-2xl border border-slate-900 bg-slate-950/60 p-6 flex flex-col justify-between hover:border-amber-500/30 transition-all duration-300 shadow-xl backdrop-blur-sm overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-bl-full group-hover:bg-amber-500/10 transition-colors" />
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">PRODUCT 1</span>
                <h3 className="text-xl font-bold text-slate-100 group-hover:text-amber-400 transition-colors mt-1">
                  Customer Mobile Experience
                </h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Mobile-first, simplified checkout ordering system. No dashboard menus, no setting leaks, pure customer ordering.
                </p>
              </div>
              
              <ul className="text-slate-500 text-xs space-y-1.5 pt-2">
                <li className="flex items-center gap-2">✓ Dynamic reels & food videos</li>
                <li className="flex items-center gap-2">✓ Category chips navigation</li>
                <li className="flex items-center gap-2">✓ Real-time order tracker</li>
              </ul>
            </div>

            <Link 
              href="/r/qr-cafe" 
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              Open Customer App <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Restaurant Management Portal */}
          <div className="group relative rounded-2xl border border-slate-900 bg-slate-950/60 p-6 flex flex-col justify-between hover:border-violet-500/30 transition-all duration-300 shadow-xl backdrop-blur-sm overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-600/5 rounded-bl-full group-hover:bg-violet-600/10 transition-colors" />
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest font-mono">PRODUCT 2</span>
                <h3 className="text-xl font-bold text-slate-100 group-hover:text-violet-400 transition-colors mt-1">
                  Restaurant Operations Portal
                </h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Desktop-first interface for cafe staff and managers. Orders list, live kitchen ticket board, menu creator, and analytics.
                </p>
              </div>

              <ul className="text-slate-500 text-xs space-y-1.5 pt-2">
                <li className="flex items-center gap-2">✓ Fullscreen Kitchen Ticket screen</li>
                <li className="flex items-center gap-2">✓ Menu Editor (CRUD items)</li>
                <li className="flex items-center gap-2">✓ QR code print generator</li>
              </ul>
            </div>

            <Link 
              href="/portal/dashboard" 
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-slate-100 font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              Open Restaurant Portal <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Super Admin Platform */}
          <div className="group relative rounded-2xl border border-slate-900 bg-slate-950/60 p-6 flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 shadow-xl backdrop-blur-sm overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full group-hover:bg-emerald-500/10 transition-colors" />
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">PRODUCT 3</span>
                <h3 className="text-xl font-bold text-slate-100 group-hover:text-emerald-400 transition-colors mt-1">
                  Super Admin SaaS Platform
                </h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Enterprise control center for the platform owners. Track platform revenue, subscriptions status, and tenant moderation.
                </p>
              </div>

              <ul className="text-slate-500 text-xs space-y-1.5 pt-2">
                <li className="flex items-center gap-2">✓ Approve or suspend restaurants</li>
                <li className="flex items-center gap-2">✓ Subscription Plan Editor</li>
                <li className="flex items-center gap-2">✓ Platform transaction auditing</li>
              </ul>
            </div>

            <Link 
              href="/admin/dashboard" 
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-slate-100 font-bold text-sm flex items-center justify-center gap-2 transition-all"
            >
              Open Super Admin <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Backend Note */}
        <div className="flex items-center gap-3 p-4 bg-slate-900/60 border border-slate-800 rounded-xl max-w-2xl text-xs text-slate-400">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <p>
            <strong>Developer Tip:</strong> Start the Node.js backend server inside the <code>/backend</code> directory on port <code>5001</code> to enable real-time Socket.IO ticket syncing. If the backend is not running, the application will automatically fall back to an internal simulated state.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-600">
        QR Cafe Platform • Decoupled SaaS Architecture Model • 2026
      </footer>
    </div>
  );
}
