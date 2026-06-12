'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { Users, Plus, ShieldCheck, Mail, X } from 'lucide-react';

export default function PortalStaff() {
  const { selectedRestaurant } = usePortal();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: 'Waiter', email: '' });

  const loadStaff = async () => {
    try {
      const data = await api.getPortalStaff(selectedRestaurant);
      setStaff(data);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, [selectedRestaurant]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.addPortalStaff(selectedRestaurant, formData);
      setShowAddForm(false);
      loadStaff();
    } catch(e) {
      console.error(e);
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Manager': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Kitchen Staff': return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'Cashier': return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      default: return 'bg-slate-900 border border-slate-800 text-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-white">Staff Organization Roster</h2>
          <p className="text-xs text-slate-500 font-medium">Manage server accounts, kitchen staff, role privileges, and permissions.</p>
        </div>
        
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-violet-600 hover:bg-violet-750 text-white font-bold text-xs rounded-xl shadow-lg shadow-violet-600/10 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Register Staff
        </button>
      </div>

      {/* Staff grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {staff.map((member) => (
          <div key={member.id} className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-violet-400 text-sm">
              {member.name.split(' ').map(n=>n[0]).join('')}
            </div>
            
            <div className="space-y-2 flex-1 min-w-0">
              <div>
                <h3 className="text-xs font-black text-slate-100 truncate">{member.name}</h3>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider mt-1.5 inline-block ${getRoleBadgeColor(member.role)}`}>
                  {member.role}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <Mail className="w-3.5 h-3.5" />
                <span className="truncate">{member.email}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Register Staff Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowAddForm(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider">Register Team Member</h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-slate-300 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Full Name</label>
                <input 
                  type="text" 
                  required 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Operational Role</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  <option value="Manager">Manager</option>
                  <option value="Kitchen Staff">Kitchen Staff</option>
                  <option value="Cashier">Cashier</option>
                  <option value="Waiter">Waiter</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-violet-650 hover:bg-violet-700 text-white font-black rounded-xl text-xs uppercase tracking-wider transition-colors active:scale-98"
              >
                Register & Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
