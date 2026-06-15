'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ChefHat, 
  BookOpen, 
  BarChart3, 
  Users, 
  Settings, 
  QrCode, 
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { api } from '@/utils/api';
import { io } from 'socket.io-client';

const PortalContext = createContext();

export function usePortal() {
  return useContext(PortalContext);
}

export default function PortalLayout({ children }) {
  const pathname = usePathname();
  const [selectedRestaurant, setSelectedRestaurant] = useState('qr-cafe');
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [activeRestaurantInfo, setActiveRestaurantInfo] = useState(null);
  const [orders, setOrders] = useState([]);
  const [newOrderAlert, setNewOrderAlert] = useState(false);

  // Load tenant list and initial details
  useEffect(() => {
    async function loadData() {
      try {
        // Log in to get authentication token
        await api.loginPortal();

        const list = await api.getAdminRestaurants();
        setRestaurantsList(list);
        
        const active = list.find(r => r.slug === selectedRestaurant);
        if (active) setActiveRestaurantInfo(active);

        // Fetch portal orders
        const ords = await api.getPortalOrders(selectedRestaurant);
        setOrders(ords);
      } catch (e) {
        console.error(e);
      }
    }
    loadData();
  }, [selectedRestaurant]);

  // Real-time sockets for new orders in the portal
  useEffect(() => {
    if (!activeRestaurantInfo) return;

    const backendUrl = api.getBackendUrl();
    const socket = io(backendUrl, { transports: ['websocket', 'polling'] });

    socket.emit('join_tenant', activeRestaurantInfo.id);

    // Listen for new orders placed by customers
    socket.on('ORDER_CREATED', (newOrder) => {
      console.log('Kitchen received new order:', newOrder);
      const mappedOrder = {
        id: newOrder.id,
        orderNumber: newOrder.orderNumber,
        tableNo: newOrder.table?.tableNumber || `Table ${newOrder.tableId}`,
        status: newOrder.status,
        items: newOrder.items.map(it => ({
          id: it.id,
          name: it.menuItem?.name || 'Unknown Item',
          quantity: it.quantity,
          price: it.price
        })),
        subtotal: newOrder.subtotal,
        tax: newOrder.tax,
        total: newOrder.total,
        createdAt: newOrder.createdAt
      };
      
      setOrders(prev => {
        if (prev.some(o => o.id === mappedOrder.id)) return prev;
        return [mappedOrder, ...prev];
      });
      setNewOrderAlert(true);
      // Play notification chime
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/911/911-84.wav');
        audio.volume = 0.5;
        audio.play();
      } catch(e) {}
    });

    // Listen for status changes
    socket.on('order_updated', (updated) => {
      const mappedOrder = {
        id: updated.id,
        orderNumber: updated.orderNumber,
        tableNo: updated.table?.tableNumber || `Table ${updated.tableId}`,
        status: updated.status,
        items: updated.items.map(it => ({
          id: it.id,
          name: it.menuItem?.name || 'Unknown Item',
          quantity: it.quantity,
          price: it.price
        })),
        subtotal: updated.subtotal,
        tax: updated.tax,
        total: updated.total,
        createdAt: updated.createdAt
      };
      setOrders(prev => prev.map(o => o.id === mappedOrder.id ? mappedOrder : o));
    });

    return () => {
      socket.disconnect();
    };
  }, [activeRestaurantInfo]);

  // Navigation Items
  const menuItems = [
    { label: 'Dashboard', path: '/portal/dashboard', icon: LayoutDashboard },
    { label: 'Orders Queue', path: '/portal/orders', icon: ShoppingBag },
    { label: 'Kitchen Screen', path: '/portal/kitchen', icon: ChefHat },
    { label: 'Menu Creator', path: '/portal/menu', icon: BookOpen },
    { label: 'Analytics Insights', path: '/portal/analytics', icon: BarChart3 },
    { label: 'Staff Roster', path: '/portal/staff', icon: Users },
    { label: 'Settings', path: '/portal/settings', icon: Settings },
  ];

  return (
    <PortalContext.Provider value={{
      selectedRestaurant,
      activeRestaurantInfo,
      orders,
      setOrders,
      restaurantsList,
      newOrderAlert,
      setNewOrderAlert
    }}>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        {/* Header Bar */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-30 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-violet-500 flex items-center justify-center font-bold">
              C
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider uppercase bg-gradient-to-r from-violet-400 to-violet-200 bg-clip-text text-transparent">
                Cafe Portal
              </h1>
              <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">Restaurant SaaS</p>
            </div>
          </div>

          {/* Real-time connection badge */}
          <div className="flex items-center gap-4">
            {newOrderAlert && (
              <button 
                onClick={() => setNewOrderAlert(false)}
                className="px-3 py-1 rounded bg-amber-500 text-slate-950 text-[10px] font-black animate-pulse uppercase tracking-wider"
              >
                New Order Received! Dismiss
              </button>
            )}
            
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Realtime Connected</span>
            </div>

            {/* Tenant Selection Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-xs font-bold hover:bg-slate-900 transition-colors">
                <span>{activeRestaurantInfo?.name || 'QR Cafe'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <div className="absolute right-0 mt-1.5 w-48 rounded-lg border border-slate-800 bg-slate-950 p-1 hidden group-hover:block z-50">
                {restaurantsList.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRestaurant(r.slug)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs font-medium hover:bg-slate-900 transition-colors ${selectedRestaurant === r.slug ? 'text-violet-400 font-bold' : 'text-slate-400'}`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Navigation */}
          <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider px-3 block mb-3">MODULES</span>
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    href={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-bold transition-all ${isActive ? 'bg-violet-600/10 border-l-2 border-violet-500 text-violet-400' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Footer Profile */}
            <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-violet-400">
                AJ
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-slate-200 truncate">Alex Johnson</p>
                <p className="text-[9px] text-slate-500 font-medium">Role: Manager</p>
              </div>
            </div>
          </aside>

          {/* Page Content Panel */}
          <main className="flex-1 overflow-y-auto bg-slate-950/40 relative">
            {children}
          </main>
        </div>
      </div>
    </PortalContext.Provider>
  );
}
