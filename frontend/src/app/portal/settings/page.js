'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { QrCode, Print, Download, Plus, Save, Compass, Clock, Check } from 'lucide-react';

export default function PortalSettings() {
  const { selectedRestaurant, activeRestaurantInfo } = usePortal();
  const [qrs, setQrs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTable, setNewTable] = useState('');
  const [restStatus, setRestStatus] = useState('Open');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const loadQRs = async () => {
    try {
      const data = await api.getPortalQRs(selectedRestaurant);
      setQrs(data);
      if (activeRestaurantInfo) {
        setRestStatus(activeRestaurantInfo.status);
      }
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQRs();
  }, [selectedRestaurant, activeRestaurantInfo]);

  const handleCreateQR = async (e) => {
    e.preventDefault();
    if (!newTable) return;
    try {
      await api.createPortalQR(selectedRestaurant, newTable);
      setNewTable('');
      loadQRs();
    } catch(e) {
      console.error(e);
    }
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handlePrintQR = (tableNo) => {
    // Open a print simulation window
    if (typeof window === 'undefined') return;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR - ${tableNo}</title>
          <style>
            body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 90vh; text-align: center; }
            .card { border: 2px solid #000; padding: 40px; border-radius: 20px; max-width: 300px; }
            .qr-placeholder { width: 200px; height: 200px; margin: 20px auto; background: repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 0 / 20px 20px; border: 4px solid #000; }
            h1 { margin-bottom: 0; font-size: 28px; }
            p { margin-top: 5px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>${activeRestaurantInfo?.name || 'QR Cafe'}</h1>
            <p>Scan to Order Food</p>
            <div class="qr-placeholder"></div>
            <h2>${tableNo}</h2>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Settings Header */}
      <div>
        <h2 className="text-xl font-black text-white">Cafe Profile & Table QR Settings</h2>
        <p className="text-xs text-slate-500 font-medium">Manage operating statuses, metadata tags, and table QR code cards.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Profile Settings form */}
        <div className="xl:col-span-1 bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-200">SaaS Shop Metadata</h3>
          
          <form onSubmit={handleSaveSettings} className="space-y-4 text-slate-350 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Cafe Name</label>
              <input 
                type="text" 
                defaultValue={activeRestaurantInfo?.name} 
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Shop Status</label>
              <select 
                value={restStatus}
                onChange={(e) => setRestStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500 font-medium"
              >
                <option value="Open">🟢 Shop Open (Taking Orders)</option>
                <option value="Closed">🔴 Shop Closed</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Cuisine / Tags</label>
              <input 
                type="text" 
                defaultValue={activeRestaurantInfo?.cuisine} 
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Physical Address</label>
              <input 
                type="text" 
                defaultValue={activeRestaurantInfo?.address} 
                className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500 font-medium"
              />
            </div>

            <button 
              type="submit"
              className="w-full py-3 bg-violet-600 hover:bg-violet-750 text-white font-black rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
            >
              {saveSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>{saveSuccess ? 'Changes Saved!' : 'Save Cafe Profile'}</span>
            </button>
          </form>
        </div>

        {/* Table QR Management */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-black text-slate-200">Table QR Codes</h3>
                <p className="text-[10px] text-slate-500">Generate, print, and track scan counts for custom table nodes.</p>
              </div>

              {/* Generate form inline */}
              <form onSubmit={handleCreateQR} className="flex gap-2">
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Table 6" 
                  value={newTable}
                  onChange={(e) => setNewTable(e.target.value)}
                  className="bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-violet-500 placeholder-slate-600 font-bold"
                />
                <button 
                  type="submit"
                  className="bg-violet-650 hover:bg-violet-700 text-white px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            </div>

            {/* QR Table Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {qrs.map((qr) => (
                <div key={qr.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-4 flex gap-4 items-center hover:border-slate-800 transition-colors">
                  {/* QR code icon preview */}
                  <div className="w-16 h-16 bg-white rounded-xl border border-slate-800 flex items-center justify-center text-slate-950 shrink-0">
                    <QrCode className="w-11 h-11" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="text-xs font-black text-slate-100">{qr.tableNo}</h4>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Compass className="w-3.5 h-3.5" />
                      <span>{qr.scans} scans logged</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button 
                        onClick={() => handlePrintQR(qr.tableNo)}
                        className="text-[9px] font-black text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded hover:bg-violet-500 hover:text-white transition-colors uppercase tracking-wider"
                      >
                        Print QR
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            <span>Dynamic URL: <code>order.qrcafe.com/r/{selectedRestaurant}</code></span>
          </div>
        </div>
      </div>
    </div>
  );
}
