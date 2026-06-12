'use client';

import React, { useState } from 'react';
import { useApp } from './layout';
import { Star, Heart, Flame, Search, ArrowRight, Play, ShoppingBag, Eye, X } from 'lucide-react';
import Link from 'next/link';

export default function CustomerHome() {
  const { restaurant, categories, menuItems, reels, addToCart, cart, restaurantSlug } = useApp();
  const [activeReel, setActiveReel] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  if (!restaurant) return null;

  // Filter recommended items
  const recommendedItems = menuItems.filter(item => item.isRecommended && item.available);
  const popularItems = menuItems.filter(item => item.isPopular && item.available);

  // Cart total items
  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);
  const cartTotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);

  return (
    <div className="flex-1 flex flex-col font-sans select-none overflow-y-auto">
      {/* Hero Banner & Info */}
      <div className="relative h-48 w-full shrink-0">
        <img 
          src={restaurant.banner} 
          alt={restaurant.name} 
          className="w-full h-full object-cover brightness-[0.7]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
        
        {/* Floating Open Status */}
        <span className="absolute top-4 right-4 bg-emerald-500 text-slate-950 font-black text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
          {restaurant.status}
        </span>
      </div>

      {/* Restaurant Header */}
      <div className="px-4 -mt-10 relative z-10 space-y-3 shrink-0">
        <div className="flex items-end gap-3">
          <img 
            src={restaurant.logo} 
            alt={restaurant.name} 
            className="w-20 h-20 rounded-2xl object-cover border-4 border-slate-950 shadow-xl"
          />
          <div className="pb-1">
            <h2 className="text-xl font-black text-white tracking-tight">{restaurant.name}</h2>
            <p className="text-xs text-slate-400 font-medium">{restaurant.cuisine}</p>
          </div>
        </div>

        {/* Rating and Info Pill */}
        <div className="flex items-center gap-3 text-xs bg-slate-900/60 backdrop-blur-sm border border-slate-800 p-2.5 rounded-xl">
          <div className="flex items-center gap-1 text-amber-500 font-bold">
            <Star className="w-4 h-4 fill-amber-500" />
            <span>{restaurant.rating}</span>
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
          <span className="text-slate-300 font-medium">{restaurant.address}</span>
        </div>
      </div>

      {/* Search Bar Redirect */}
      <div className="px-4 mt-4 shrink-0">
        <Link href={`/r/${restaurantSlug}/menu`} className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-3 rounded-xl text-slate-500 text-sm active:scale-[0.98] transition-all">
          <Search className="w-4 h-4 text-slate-400" />
          <span>Craving something? Search the menu...</span>
        </Link>
      </div>

      {/* Food Video Reels */}
      <div className="px-4 mt-6 space-y-3 shrink-0">
        <div className="flex items-center gap-1.5 text-slate-200">
          <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
          <h3 className="font-extrabold text-sm uppercase tracking-wider">Instagram Food Reels</h3>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
          {reels.map((reel) => (
            <div 
              key={reel.id} 
              onClick={() => setActiveReel(reel)}
              className="relative w-28 h-40 rounded-xl overflow-hidden shrink-0 border border-slate-800 shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              {/* Fallback image of the item */}
              <div className="absolute inset-0 bg-slate-900" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />
              
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="w-8 h-8 rounded-full bg-slate-950/70 border border-white/20 flex items-center justify-center text-white backdrop-blur-sm">
                  <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                </div>
              </div>

              <div className="absolute bottom-2 left-2 right-2 z-20">
                <p className="text-[10px] font-bold text-white truncate">{reel.title}</p>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-[9px] text-amber-400 font-bold">${reel.price}</span>
                  <span className="text-[8px] text-slate-400 flex items-center gap-0.5">
                    <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500" /> {reel.likes}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Horizontal Scrolling */}
      <div className="px-4 mt-6 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-300">Browse Categories</h3>
          <Link href={`/r/${restaurantSlug}/menu`} className="text-xs text-amber-500 font-bold flex items-center gap-0.5">
            See All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => (
            <Link 
              key={cat.id} 
              href={`/r/${restaurantSlug}/menu?category=${cat.id}`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold shrink-0 hover:bg-slate-800 transition-colors"
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Recommended Combinations */}
      <div className="px-4 mt-6 shrink-0">
        <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-300 mb-3">Chef's AI Recommendations</h3>
        <div className="flex gap-4 overflow-x-auto no-scrollbar py-1">
          {recommendedItems.slice(0, 3).map((item) => (
            <div 
              key={item.id}
              className="w-48 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-900 rounded-2xl p-3 flex flex-col justify-between shrink-0 shadow-lg"
            >
              <div>
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-24 object-cover rounded-xl border border-slate-800/80 mb-2"
                />
                <h4 className="text-xs font-black text-slate-200 line-clamp-1">{item.name}</h4>
                <p className="text-[10px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">{item.description}</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-900">
                <span className="text-xs font-black text-amber-400">${item.price}</span>
                <button 
                  onClick={() => addToCart(item)}
                  className="text-[10px] px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-lg transition-transform active:scale-95"
                >
                  ADD +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Items */}
      <div className="px-4 mt-6 pb-6 shrink-0">
        <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-300 mb-3">Popular Dishes</h3>
        <div className="space-y-3">
          {popularItems.map((item) => (
            <div 
              key={item.id}
              className="bg-slate-900/40 border border-slate-900 rounded-2xl p-3 flex gap-3 shadow-md"
            >
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-20 h-20 object-cover rounded-xl border border-slate-800 shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 truncate">{item.name}</h4>
                  <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mt-0.5">{item.description}</p>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-extrabold text-amber-400">${item.price}</span>
                  <button 
                    onClick={() => addToCart(item)}
                    className="text-[10px] px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold rounded-lg hover:bg-amber-500 hover:text-slate-950 transition-colors"
                  >
                    ADD +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Floating Cart Button */}
      {cartCount > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-40">
          <Link 
            href={`/r/${restaurantSlug}/cart`}
            className="flex items-center justify-between bg-amber-500 text-slate-950 px-4 py-3.5 rounded-2xl font-black text-sm shadow-xl shadow-amber-500/20 hover:bg-amber-600 transition-all active:scale-98"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 fill-slate-950" />
              <span>{cartCount} {cartCount === 1 ? 'item' : 'items'} added</span>
            </div>
            <span className="flex items-center gap-1.5">
              View Cart (${cartTotal.toFixed(2)}) <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      )}

      {/* Instagram Reel Modal Viewport Overlay */}
      {activeReel && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm h-[80vh] bg-slate-950 border border-slate-900 rounded-3xl relative flex flex-col overflow-hidden shadow-2xl">
            {/* Header overlay */}
            <div className="absolute top-4 left-4 right-4 z-30 flex justify-between items-center text-white bg-slate-950/40 backdrop-blur-sm px-3 py-2 rounded-xl border border-white/5">
              <div>
                <p className="text-xs font-black">{activeReel.title}</p>
                <p className="text-[10px] text-slate-400">Autoplaying food reel</p>
              </div>
              <button 
                onClick={() => setActiveReel(null)}
                className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Video container */}
            <div className="flex-1 relative bg-black flex items-center justify-center">
              <video 
                src={activeReel.videoUrl} 
                autoPlay 
                loop 
                playsInline
                controls
                className="w-full h-full object-cover"
              />
            </div>

            {/* Add to Cart Footer Bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-4 z-20">
              <div className="text-white">
                <span className="text-[10px] text-slate-400 block font-mono">ORDER NOW</span>
                <span className="text-base font-black text-amber-400">${activeReel.price}</span>
              </div>
              <button 
                onClick={() => {
                  const item = menuItems.find(i => i.id === activeReel.itemId);
                  if (item) addToCart(item);
                  setActiveReel(null);
                }}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-sm flex items-center justify-center gap-2"
              >
                Add To Cart <ShoppingBag className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
