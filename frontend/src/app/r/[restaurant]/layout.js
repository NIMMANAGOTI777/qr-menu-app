'use client';

import React, { createContext, useContext, useState, useEffect, use } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Search, ShoppingBag, ClipboardList, User } from 'lucide-react';
import { api } from '@/utils/api';

const AppContext = createContext();

export function useApp() {
  return useContext(AppContext);
}

export default function CustomerLayout({ children, params }) {
  const router = useRouter();
  const pathname = usePathname();
  const unwrappedParams = use(params);
  const restaurantSlug = unwrappedParams.restaurant || 'qr-cafe';

  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [reels, setReels] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableNo, setTableNo] = useState('Table 1');

  // Load initial data
  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getRestaurantData(restaurantSlug);
        setRestaurant(data.restaurant);
        setCategories(data.categories);
        setMenuItems(data.menuItems);
        setReels(data.reels);
        
        // Load cart from localStorage
        if (typeof window !== 'undefined') {
          try {
            const savedCart = localStorage.getItem(`cart_${restaurantSlug}`);
            if (savedCart) setCart(JSON.parse(savedCart));
          } catch (e) {}
          
          // Parse query parameter t
          const searchParams = new URLSearchParams(window.location.search);
          const tParam = searchParams.get('t');
          if (tParam) {
            const tableLabel = `Table ${tParam}`;
            setTableNo(tableLabel);
            localStorage.setItem(`table_${restaurantSlug}`, tableLabel);
          } else {
            try {
              const savedTable = localStorage.getItem(`table_${restaurantSlug}`);
              if (savedTable) setTableNo(savedTable);
            } catch (e) {}
          }

          try {
            const storedOrders = localStorage.getItem(`qr_orders`);
            if (storedOrders) setOrders(JSON.parse(storedOrders));
          } catch (e) {}
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [restaurantSlug]);

  // Save cart to local storage
  const saveCart = (newCart) => {
    setCart(newCart);
    try {
      localStorage.setItem(`cart_${restaurantSlug}`, JSON.stringify(newCart));
    } catch (e) {}
  };

  const addToCart = (item) => {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      saveCart(cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      saveCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    const existing = cart.find(i => i.id === itemId);
    if (existing && existing.quantity > 1) {
      saveCart(cart.map(i => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i));
    } else {
      saveCart(cart.filter(i => i.id !== itemId));
    }
  };

  const clearCart = () => {
    saveCart([]);
  };

  const updateTable = (table) => {
    setTableNo(table);
    try {
      localStorage.setItem(`table_${restaurantSlug}`, table);
    } catch (e) {}
  };

  const addOrder = (order) => {
    const updated = [order, ...orders];
    setOrders(updated);
    try {
      localStorage.setItem(`qr_orders`, JSON.stringify(updated));
    } catch (e) {}
  };

  // Bottom Navigation links
  const navItems = [
    { label: 'Home', path: `/r/${restaurantSlug}`, icon: Home },
    { label: 'Search', path: `/r/${restaurantSlug}/menu`, icon: Search },
    { label: 'Cart', path: `/r/${restaurantSlug}/cart`, icon: ShoppingBag, badge: cart.reduce((a, b) => a + b.quantity, 0) },
    { label: 'Orders', path: `/r/${restaurantSlug}/orders`, icon: ClipboardList },
    { label: 'Profile', path: `/r/${restaurantSlug}/profile`, icon: User },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-400">Loading Menu...</p>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={{
      restaurant,
      categories,
      menuItems,
      reels,
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      tableNo,
      updateTable,
      orders,
      addOrder,
      restaurantSlug
    }}>
      <div className="w-full bg-slate-900 min-h-screen flex justify-center">
        {/* Dynamic style override for tenant branding */}
        {restaurant?.primaryColor && (
          <style dangerouslySetInnerHTML={{__html: `
            :root {
              --primary-color: ${restaurant.primaryColor};
            }
            .text-amber-500 {
              color: ${restaurant.primaryColor} !important;
            }
            .bg-amber-500 {
              background-color: ${restaurant.primaryColor} !important;
            }
            .border-amber-500 {
              border-color: ${restaurant.primaryColor} !important;
            }
            .bg-amber-500\\/10 {
              background-color: ${restaurant.primaryColor}1a !important;
            }
            .bg-amber-500\\/20 {
              background-color: ${restaurant.primaryColor}33 !important;
            }
          `}} />
        )}
        {/* Mobile Viewport Container */}
        <div className="w-full max-w-md bg-slate-950 text-slate-100 min-h-screen flex flex-col relative shadow-2xl border-x border-slate-900 pb-20">
          {/* Active Table Top Bar */}
          <div className="bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 flex items-center justify-between shrink-0 z-40 text-xs font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Ordering Live
            </span>
            <span className="bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-md text-[10px] uppercase font-black tracking-wider shadow-sm animate-bounce">
              {tableNo}
            </span>
          </div>

          {children}

          {/* Bottom Navigation */}
          <nav className="absolute bottom-0 left-0 right-0 h-16 bg-slate-950/90 backdrop-blur-lg border-t border-slate-900 flex items-center justify-around z-40 px-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.label} 
                  href={item.path} 
                  className={`flex flex-col items-center justify-center gap-1 w-12 h-12 transition-all ${isActive ? 'text-amber-500 scale-105' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {item.badge > 0 && (
                      <span className="absolute -top-2 -right-2 bg-amber-500 text-slate-950 text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center animate-pulse">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium tracking-tight">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </AppContext.Provider>
  );
}
