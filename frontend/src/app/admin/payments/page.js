'use client';

import React from 'react';
import { useAdmin } from '../layout';
import { CreditCard, DollarSign, Calendar, Sparkles } from 'lucide-react';

export default function AdminPayments() {
  const { stats } = useAdmin();

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-white">Platform Transaction Logs</h2>
        <p className="text-xs text-slate-500 font-medium">Verify credit card invoices, subscription billing events, and gateway logs.</p>
      </div>

      {/* Transaction Table */}
      <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-350">
            <thead className="text-[10px] text-slate-500 uppercase bg-slate-950/80 border-b border-slate-850 tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Restaurant Tenant</th>
                <th className="px-6 py-4">Subscription Plan</th>
                <th className="px-6 py-4 text-right">Invoice Amount</th>
                <th className="px-6 py-4">Checkout Date</th>
                <th className="px-6 py-4 text-center">Gateway Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {stats?.paymentsLog.map((pay) => (
                <tr key={pay.id} className="hover:bg-slate-850/30 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-slate-400">{pay.id}</td>
                  <td className="px-6 py-4 font-bold text-slate-200">{pay.restaurantName}</td>
                  <td className="px-6 py-4 font-semibold text-slate-400">{pay.planName}</td>
                  <td className="px-6 py-4 text-right font-black text-emerald-400">${pay.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {new Date(pay.date).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-wider text-[9px] border border-emerald-500/20">
                      {pay.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
