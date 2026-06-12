'use client';

import React, { useState } from 'react';
import { useAdmin } from '../layout';
import { api } from '@/utils/api';
import { Layers, Plus, Save, Trash2, X, Check } from 'lucide-react';

export default function AdminPlans() {
  const { plans, setPlans } = useAdmin();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    billing: 'monthly',
    features: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      price: parseFloat(formData.price),
      billing: formData.billing,
      features: formData.features.split(',').map(f => f.trim()).filter(Boolean)
    };

    try {
      const res = await api.addAdminPlan(payload);
      if (res) {
        setPlans(prev => [...prev, res]);
        setShowAddForm(false);
        setFormData({ name: '', price: '', billing: 'monthly', features: '' });
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-white">SaaS Plans & Subscription Creator</h2>
          <p className="text-xs text-slate-500 font-medium">Edit billing structures, feature catalogs, and access indexes.</p>
        </div>
        
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/10 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Create SaaS Plan
        </button>
      </div>

      {/* Plans list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-slate-900 border border-slate-850 rounded-3xl p-6 flex flex-col justify-between hover:border-slate-800 transition-colors shadow-lg relative overflow-hidden">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-200">{plan.name}</h3>
                <div className="mt-2.5 flex items-baseline">
                  <span className="text-3xl font-black text-emerald-400">${plan.price}</span>
                  <span className="text-slate-550 text-[10px] uppercase font-bold tracking-wider ml-1">/ {plan.billing}</span>
                </div>
              </div>

              <div className="w-full h-px bg-slate-950" />

              <div className="space-y-2">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Features included</span>
                <ul className="text-[11px] text-slate-400 space-y-2">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider">Create SaaS Plan</h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-slate-350 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Plan Name</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Price ($)</label>
                  <input 
                    type="number" 
                    required 
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Billing cycle</label>
                  <select 
                    value={formData.billing}
                    onChange={(e) => setFormData({ ...formData, billing: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Features (comma separated)</label>
                <textarea 
                  required 
                  rows={2}
                  placeholder="e.g. Unlimited tables, AI menus, Priority Support"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-emerald-650 hover:bg-emerald-750 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-colors active:scale-98"
              >
                Publish SaaS Plan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
