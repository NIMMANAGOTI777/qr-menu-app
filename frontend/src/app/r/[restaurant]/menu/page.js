'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useApp } from '../layout';
import { Search, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/navigation';
import { useRouter, useSearchParams } from 'next/navigation';

function MenuContent() {
  const { categories, menuItems, addToCart, cart, restaurantSlug } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Load category from query params if available
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  // Filter items
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    return matchesSearch && matchesCategory && item.available;
  });

  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const cartTotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Sticky Top Header & Search */}
      <div className="bg-slate-950 p-4 border-b border-slate-900 sticky top-0 z-30 space-y-3 shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push(`/r/${restaurantSlug}`)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-black text-white uppercase tracking-wider">Browse Menu</h2>
        </div>

        {/* Sticky Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search for coffee, burgers, pizza..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 px-11 py-3.5 rounded-xl text-sm focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>
      </div>

      {/* Category Scrolling Chips */}
      <div className="bg-slate-950/60 backdrop-blur-md px-4 py-3 border-b border-slate-900 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedCategory === 'all' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
        >
          All Items 🍽️
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${selectedCategory === cat.id ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Food list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-24">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <p className="text-sm font-medium">No dishes match your selection.</p>
            <p className="text-xs mt-1">Try resetting search or filters.</p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div 
              key={item.id}
              className="bg-slate-900/30 border border-slate-900/60 rounded-2xl p-3.5 flex gap-4 hover:border-slate-800 transition-colors shadow-sm"
            >
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-24 h-24 object-cover rounded-xl border border-slate-800 shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <h3 className="text-sm font-black text-slate-200 truncate">{item.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{item.description}</p>
                </div>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-900/40">
                  <span className="text-sm font-black text-amber-400">${item.price}</span>
                  <button 
                    onClick={() => addToCart(item)}
                    className="text-xs px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-500/10 active:scale-95 transition-all"
                  >
                    ADD +
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Drawer */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-40">
          <button 
            onClick={() => router.push(`/r/${restaurantSlug}/cart`)}
            className="flex items-center justify-between bg-amber-500 text-slate-950 w-full px-4 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-amber-500/20 active:scale-98 transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 fill-slate-950" />
              <span>{cartCount} {cartCount === 1 ? 'item' : 'items'} ready</span>
            </div>
            <span className="flex items-center gap-1.5">
              Checkout Cart (${cartTotal.toFixed(2)}) <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function CustomerMenu() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <MenuContent />
    </Suspense>
  );
}
