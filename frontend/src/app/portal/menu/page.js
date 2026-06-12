'use client';

import React, { useEffect, useState } from 'react';
import { usePortal } from '../layout';
import { api } from '@/utils/api';
import { BookOpen, Plus, Edit, Trash2, Check, X, FileText, ToggleLeft, ToggleRight } from 'lucide-react';

export default function PortalMenu() {
  const { selectedRestaurant } = usePortal();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Editor form state
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    image: '',
    video: ''
  });

  const loadMenu = async () => {
    try {
      const data = await api.getPortalMenu(selectedRestaurant);
      setCategories(data.categories);
      setItems(data.items);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [selectedRestaurant]);

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      categoryId: item.categoryId,
      image: item.image,
      video: item.video || ''
    });
  };

  const handleCreateClick = () => {
    setEditingItem({ id: null }); // Flag new creation
    setFormData({
      name: '',
      description: '',
      price: '',
      categoryId: categories[0]?.id || '',
      image: '',
      video: ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      price: parseFloat(formData.price)
    };
    if (editingItem.id) {
      payload.id = editingItem.id;
    }

    try {
      await api.saveMenuItem(selectedRestaurant, payload);
      setEditingItem(null);
      loadMenu(); // Refresh
    } catch(e) {
      console.error(e);
    }
  };

  const handleDelete = async (itemId) => {
    if (confirm("Are you sure you want to delete this menu item?")) {
      try {
        await api.deleteMenuItem(itemId);
        loadMenu();
      } catch(e) {
        console.error(e);
      }
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      await api.saveMenuItem(selectedRestaurant, {
        id: item.id,
        available: !item.available
      });
      loadMenu();
    } catch(e) {
      console.error(e);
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
          <h2 className="text-xl font-black text-white">Menu & Category Manager</h2>
          <p className="text-xs text-slate-500">Edit food recipes, price indexes, visual media cards, and online status.</p>
        </div>
        
        <button 
          onClick={handleCreateClick}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-violet-600 hover:bg-violet-750 text-white font-bold text-xs rounded-xl shadow-lg shadow-violet-600/10 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Menu Item
        </button>
      </div>

      {/* Grid Menu List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div key={item.id} className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-800 transition-colors">
            {/* Visual Header */}
            <div className="relative h-36">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
              <span className={`absolute top-3 right-3 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${item.available ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}>
                {item.available ? 'Available' : 'Sold Out'}
              </span>
            </div>

            {/* Content Details */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-black text-slate-200 line-clamp-1 pr-2">{item.name}</h3>
                  <span className="text-xs font-black text-amber-500">${item.price.toFixed(2)}</span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
                <div className="flex gap-2.5 pt-1.5">
                  <span className="text-[9px] font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded uppercase tracking-wider">
                    {categories.find(c => c.id === item.categoryId)?.name || 'Category'}
                  </span>
                  {item.video && (
                    <span className="text-[9px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider">
                      Reel Linked
                    </span>
                  )}
                </div>
              </div>

              {/* Action Operations */}
              <div className="pt-3 border-t border-slate-850 flex items-center justify-between">
                {/* Toggle Availability */}
                <button 
                  onClick={() => handleToggleAvailability(item)}
                  className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-350 font-bold"
                >
                  {item.available ? <ToggleRight className="w-5 h-5 text-emerald-500" /> : <ToggleLeft className="w-5 h-5" />}
                  <span>Toggle Stock</span>
                </button>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleEditClick(item)}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-violet-400"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Drawer Modal Overlay */}
      {editingItem && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setEditingItem(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider">
              {editingItem.id ? 'Edit Menu Item' : 'Create Menu Item'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-slate-300 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Dish Name</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    required 
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Category</label>
                <select 
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Description</label>
                <textarea 
                  required 
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Image Link</label>
                <input 
                  type="text" 
                  required 
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Video Reel Link (Optional)</label>
                <input 
                  type="text" 
                  value={formData.video}
                  onChange={(e) => setFormData({ ...formData, video: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-slate-200 focus:outline-none focus:border-violet-500"
                  placeholder="https://assets.mixkit.co/..."
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-violet-650 hover:bg-violet-700 text-white font-black rounded-xl text-xs uppercase tracking-wider transition-colors active:scale-98"
              >
                Save Menu Item
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
