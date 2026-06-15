// Front-end API Client with backend connector and localStorage fallback

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

// Helper to check if backend is online
async function checkBackend() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch (e) {
    return false;
  }
}

// Fallback Mock State (Client-Side Sim)
const localState = {
  restaurant: {
    id: "qr-cafe",
    slug: "qr-cafe",
    name: "QR Cafe - Gourmet Bistro",
    logo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80",
    rating: 4.8,
    status: "Open",
    address: "123 Foodie Lane, Gourmet Street",
    phone: "+1 555-0199",
    cuisine: "Cafe, Burgers, Pizza"
  },
  categories: [
    { id: "cat-coffee", name: "Coffee", icon: "☕" },
    { id: "cat-burgers", name: "Burgers", icon: "🍔" },
    { id: "cat-pizza", name: "Pizza", icon: "🍕" },
    { id: "cat-desserts", name: "Desserts", icon: "🍰" },
    { id: "cat-drinks", name: "Drinks", icon: "🥤" }
  ],
  menuItems: [
    {
      id: "item-espresso",
      categoryId: "cat-coffee",
      name: "Premium Espresso",
      description: "Rich and bold double shot espresso made from fresh Arabica beans.",
      price: 3.99,
      image: "https://images.unsplash.com/photo-1510707577719-5d6dd2949c20?w=500&auto=format&fit=crop&q=80",
      video: "https://assets.mixkit.co/videos/preview/mixkit-coffee-maker-machine-filling-a-cup-23214-large.mp4",
      available: true,
      rating: 4.9,
      isPopular: true,
      isRecommended: true
    },
    {
      id: "item-cappuccino",
      categoryId: "cat-coffee",
      name: "Velvet Cappuccino",
      description: "Espresso with thick layers of steamed milk foam, dusted with organic cocoa powder.",
      price: 4.49,
      image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=500&auto=format&fit=crop&q=80",
      video: "",
      available: true,
      rating: 4.7,
      isPopular: false,
      isRecommended: true
    },
    {
      id: "item-burger-truffle",
      categoryId: "cat-burgers",
      name: "Black Truffle Burger",
      description: "Premium angus beef, melted Swiss cheese, fresh arugula, and rich black truffle aioli on a toasted brioche bun.",
      price: 12.99,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
      video: "https://assets.mixkit.co/videos/preview/mixkit-top-shot-of-a-juicy-hamburger-being-cut-33534-large.mp4",
      available: true,
      rating: 4.9,
      isPopular: true,
      isRecommended: true
    },
    {
      id: "item-burger-cheese",
      categoryId: "cat-burgers",
      name: "Double Cheddar Smash",
      description: "Two smashed beef patties, double sharp cheddar, caramelized onions, pickles, and our signature secret sauce.",
      price: 10.99,
      image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&auto=format&fit=crop&q=80",
      video: "",
      available: true,
      rating: 4.8,
      isPopular: true,
      isRecommended: false
    },
    {
      id: "item-pizza-burrata",
      categoryId: "cat-pizza",
      name: "Fresh Burrata & Prosciutto Pizza",
      description: "Stone-baked woodfire sourdough pizza topped with creamy burrata, prosciutto, cherry tomatoes, and fresh basil oil.",
      price: 15.99,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80",
      video: "https://assets.mixkit.co/videos/preview/mixkit-putting-a-slice-of-pizza-on-a-plate-3023-large.mp4",
      available: true,
      rating: 4.9,
      isPopular: true,
      isRecommended: true
    },
    {
      id: "item-lava-cake",
      categoryId: "cat-desserts",
      name: "Molten Chocolate Lava Cake",
      description: "Warm chocolate cake with a gooey rich chocolate center, served with a scoop of organic vanilla bean gelato.",
      price: 7.99,
      image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=80",
      video: "https://assets.mixkit.co/videos/preview/mixkit-pouring-chocolate-sauce-on-cake-24536-large.mp4",
      available: true,
      rating: 4.9,
      isPopular: true,
      isRecommended: true
    }
  ],
  reels: [
    {
      id: "reel-1",
      title: "Black Truffle Burger Sizzle",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-top-shot-of-a-juicy-hamburger-being-cut-33534-large.mp4",
      likes: 245,
      itemId: "item-burger-truffle",
      price: 12.99
    },
    {
      id: "reel-2",
      title: "Fresh Burrata Pizza Pull",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-putting-a-slice-of-pizza-on-a-plate-3023-large.mp4",
      likes: 512,
      itemId: "item-pizza-burrata",
      price: 15.99
    },
    {
      id: "reel-3",
      title: "Crafting Coffee Art",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-coffee-maker-machine-filling-a-cup-23214-large.mp4",
      likes: 189,
      itemId: "item-espresso",
      price: 3.99
    }
  ],
  orders: [
    {
      id: "order-101",
      tableNo: "Table 3",
      items: [{ id: "item-burger-truffle", name: "Black Truffle Burger", quantity: 1, price: 12.99 }],
      subtotal: 12.99,
      tax: 1.04,
      total: 14.03,
      status: "Completed",
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: "order-102",
      tableNo: "Table 1",
      items: [{ id: "item-pizza-burrata", name: "Fresh Burrata Pizza", quantity: 1, price: 15.99 }],
      subtotal: 15.99,
      tax: 1.28,
      total: 17.27,
      status: "Ready",
      createdAt: new Date().toISOString()
    }
  ],
  qrs: [
    { id: "qr-1", tableNo: "Table 1", scans: 142 },
    { id: "qr-2", tableNo: "Table 2", scans: 98 },
    { id: "qr-3", tableNo: "Table 3", scans: 215 }
  ],
  staff: [
    { id: "staff-1", name: "Alex Johnson", role: "Manager", email: "alex@qrcafe.com" },
    { id: "staff-2", name: "Sarah Connor", role: "Kitchen Staff", email: "sarah@qrcafe.com" },
    { id: "staff-3", name: "Mike Tyson", role: "Waiter", email: "mike@qrcafe.com" }
  ],
  plans: [
    { id: "plan-starter", name: "Starter Tier", price: 29, billing: "monthly", features: ["Up to 5 tables", "Standard Menu Creator"] },
    { id: "plan-pro", name: "Pro Cafe Operator", price: 79, billing: "monthly", features: ["Unlimited tables", "AI Recommendations", "Socket.IO Real-time Kitchen", "Instagram Reels"] },
    { id: "plan-enterprise", name: "Enterprise Multi-Tenant", price: 199, billing: "monthly", features: ["Multiple locations", "White-label custom domain", "Full API access"] }
  ],
  payments: [
    { id: "pay-1", restaurantName: "QR Cafe - Gourmet Bistro", planName: "Pro Cafe Operator", amount: 79, date: "2026-06-01T10:00:00Z", status: "Success" }
  ]
};

// Client Storage Sync
function getLocal(key) {
  if (typeof window === 'undefined') return localState[key];
  try {
    const stored = localStorage.getItem(`qr_${key}`);
    if (!stored) {
      try {
        localStorage.setItem(`qr_${key}`, JSON.stringify(localState[key]));
      } catch (e) {}
      return localState[key];
    }
    return JSON.parse(stored);
  } catch (e) {
    console.warn("Storage blocked, falling back to mock state:", e);
    return localState[key];
  }
}

function setLocal(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`qr_${key}`, JSON.stringify(value));
  } catch (e) {
    console.warn("Failed to write to local storage:", e);
  }
}

// Helper to get headers for portal operations
function getPortalHeaders(restaurantId) {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  let tenantId = restaurantId;
  if (typeof window !== 'undefined') {
    if (!tenantId) {
      tenantId = localStorage.getItem('portal_restaurant_id') || 'qr-cafe';
    } else {
      localStorage.setItem('portal_restaurant_id', tenantId);
    }
    
    const token = localStorage.getItem('portal_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  if (tenantId) {
    headers['x-tenant-id'] = tenantId;
  }
  
  return headers;
}

// Main API Export
export const api = {
  getBackendUrl() {
    return BACKEND_URL;
  },

  async loginPortal() {
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'alex@qrcafe.com', password: 'password123' })
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof window !== 'undefined') {
          localStorage.setItem('portal_token', data.accessToken);
        }
        return data.accessToken;
      }
    } catch (e) {
      console.error("Auto login failed:", e);
    }
    return null;
  },

  // 1. Customer API
  async getRestaurantData(slug) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/customer/r/${slug}`);
        if (res.ok) return await res.json();
      } catch (e) {}
    }
    
    // Local Fallback
    const restaurant = getLocal('restaurant');
    const categories = getLocal('categories');
    const menuItems = getLocal('menuItems');
    const reels = getLocal('reels');
    return { restaurant, categories, menuItems, reels };
  },

  async createOrder(restaurantId, tableNo, items) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const cleanTableNo = tableNo.toLowerCase().startsWith('table ') ? tableNo.slice(6).trim() : tableNo;
        const res = await fetch(`${BACKEND_URL}/api/customer/orders`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'x-tenant-id': restaurantId,
            'x-table-number': cleanTableNo
          },
          body: JSON.stringify({ items })
        });
        if (res.ok) {
          const o = await res.json();
          return {
            id: o.id,
            orderNumber: o.orderNumber,
            tableNo: o.table?.tableNumber || `Table ${o.tableId}`,
            status: o.status,
            items: o.items.map(it => ({
              id: it.id,
              name: it.menuItem?.name || 'Unknown Item',
              quantity: it.quantity,
              price: it.price
            })),
            subtotal: o.subtotal,
            tax: o.tax,
            total: o.total,
            createdAt: o.createdAt
          };
        }
      } catch (e) {}
    }

    // Local Fallback
    const orders = getLocal('orders');
    const menuItems = getLocal('menuItems');
    const orderItems = items.map(cartItem => {
      const item = menuItems.find(i => i.id === cartItem.id);
      return {
        id: cartItem.id,
        name: item ? item.name : cartItem.name,
        quantity: cartItem.quantity,
        price: item ? item.price : cartItem.price
      };
    });

    const subtotal = orderItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const tax = parseFloat((subtotal * 0.08).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));

    const newOrder = {
      id: `order-${Math.floor(100 + Math.random() * 900)}`,
      restaurantId,
      tableNo,
      items: orderItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax,
      total,
      status: "PENDING",
      createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    setLocal('orders', orders);

    // Update QRs counts
    const qrs = getLocal('qrs');
    const qr = qrs.find(q => q.tableNo === tableNo);
    if (qr) {
      qr.scans += 1;
      setLocal('qrs', qrs);
    }

    return newOrder;
  },

  async getOrder(orderId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/customer/orders/${orderId}`);
        if (res.ok) {
          const o = await res.json();
          return {
            id: o.id,
            orderNumber: o.orderNumber,
            tableNo: o.table?.tableNumber || `Table ${o.tableId}`,
            status: o.status,
            items: o.items.map(it => ({
              id: it.id,
              name: it.menuItem?.name || 'Unknown Item',
              quantity: it.quantity,
              price: it.price
            })),
            subtotal: o.subtotal,
            tax: o.tax,
            total: o.total,
            createdAt: o.createdAt
          };
        }
      } catch (e) {}
    }

    // Local Fallback
    const orders = getLocal('orders');
    return orders.find(o => o.id === orderId) || null;
  },

  // 2. Restaurant Portal API
  async getPortalDashboard(restaurantId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/dashboard?restaurantId=${restaurantId}`, {
          headers: getPortalHeaders(restaurantId)
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback calculations
    const orders = getLocal('orders');
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter(o => o.createdAt.startsWith(todayStr) || o.createdAt.startsWith("2026-06-12"));
    
    const revenueToday = todayOrders
      .filter(o => o.status === "SERVED" || o.status === "Completed")
      .reduce((acc, curr) => acc + curr.total, 0);

    const pendingCount = orders.filter(o => o.status === "PENDING" || o.status === "ACCEPTED" || o.status === "PREPARING" || o.status === "Pending" || o.status === "Processing").length;
    
    return {
      revenueToday: parseFloat(revenueToday.toFixed(2)),
      ordersTodayCount: todayOrders.length,
      pendingOrdersCount: pendingCount,
      completedOrdersCount: orders.filter(o => o.status === "SERVED" || o.status === "Completed").length,
      customerCountToday: todayOrders.length + 5,
      topSellingItems: [
        { name: "Black Truffle Burger", quantity: 12 },
        { name: "Premium Espresso", quantity: 18 },
        { name: "Fresh Burrata Pizza", quantity: 8 }
      ]
    };
  },

  async getPortalOrders(restaurantId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/orders?restaurantId=${restaurantId}`, {
          headers: getPortalHeaders(restaurantId)
        });
        if (res.ok) {
          const rawOrders = await res.json();
          return rawOrders.map(o => ({
            id: o.id,
            orderNumber: o.orderNumber,
            tableNo: o.table?.tableNumber || `Table ${o.tableId}`,
            status: o.status,
            items: o.items.map(it => ({
              id: it.id,
              name: it.menuItem?.name || 'Unknown Item',
              quantity: it.quantity,
              price: it.price
            })),
            subtotal: o.subtotal,
            tax: o.tax,
            total: o.total,
            createdAt: o.createdAt
          }));
        }
      } catch (e) {}
    }

    // Local Fallback
    return getLocal('orders');
  },

  async updateOrderStatus(orderId, status) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: getPortalHeaders(),
          body: JSON.stringify({ status })
        });
        if (res.ok) {
          const o = await res.json();
          return {
            id: o.id,
            orderNumber: o.orderNumber,
            tableNo: o.table?.tableNumber || `Table ${o.tableId}`,
            status: o.status,
            items: o.items.map(it => ({
              id: it.id,
              name: it.menuItem?.name || 'Unknown Item',
              quantity: it.quantity,
              price: it.price
            })),
            subtotal: o.subtotal,
            tax: o.tax,
            total: o.total,
            createdAt: o.createdAt
          };
        }
      } catch (e) {}
    }

    // Local Fallback
    const orders = getLocal('orders');
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      setLocal('orders', orders);
    }
    return order;
  },

  async getPortalMenu(restaurantId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/menu?restaurantId=${restaurantId}`, {
          headers: getPortalHeaders(restaurantId)
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    return {
      categories: getLocal('categories'),
      items: getLocal('menuItems')
    };
  },

  async saveMenuItem(restaurantId, itemData) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const url = itemData.id 
          ? `${BACKEND_URL}/api/portal/menu/items/${itemData.id}` 
          : `${BACKEND_URL}/api/portal/menu/items`;
        const method = itemData.id ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: getPortalHeaders(restaurantId),
          body: JSON.stringify({ ...itemData, restaurantId })
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const menuItems = getLocal('menuItems');
    if (itemData.id) {
      const idx = menuItems.findIndex(i => i.id === itemData.id);
      if (idx !== -1) {
        menuItems[idx] = { ...menuItems[idx], ...itemData };
      }
    } else {
      const newItem = {
        id: `item-${Math.floor(1000 + Math.random() * 9000)}`,
        available: true,
        rating: 5.0,
        ...itemData,
        restaurantId
      };
      menuItems.push(newItem);
      itemData = newItem;
    }
    setLocal('menuItems', menuItems);
    return itemData;
  },

  async deleteMenuItem(itemId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/menu/items/${itemId}`, {
          method: 'DELETE',
          headers: getPortalHeaders()
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const menuItems = getLocal('menuItems');
    const filtered = menuItems.filter(i => i.id !== itemId);
    setLocal('menuItems', filtered);
    return { id: itemId };
  },

  async getPortalStaff(restaurantId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/staff?restaurantId=${restaurantId}`, {
          headers: getPortalHeaders(restaurantId)
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    return getLocal('staff');
  },

  async addPortalStaff(restaurantId, staffData) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/staff`, {
          method: 'POST',
          headers: getPortalHeaders(restaurantId),
          body: JSON.stringify({ ...staffData, restaurantId })
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const staff = getLocal('staff');
    const newMember = {
      id: `staff-${Math.floor(100 + Math.random() * 900)}`,
      ...staffData,
      restaurantId
    };
    staff.push(newMember);
    setLocal('staff', staff);
    return newMember;
  },

  async getPortalQRs(restaurantId) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/qr?restaurantId=${restaurantId}`, {
          headers: getPortalHeaders(restaurantId)
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    return getLocal('qrs');
  },

  async createPortalQR(restaurantId, tableNo) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/portal/qr`, {
          method: 'POST',
          headers: getPortalHeaders(restaurantId),
          body: JSON.stringify({ restaurantId, tableNo })
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const qrs = getLocal('qrs');
    const newQR = {
      id: `qr-${Math.floor(100 + Math.random() * 900)}`,
      tableNo,
      scans: 0,
      lastScan: null
    };
    qrs.push(newQR);
    setLocal('qrs', qrs);
    return newQR;
  },

  // 3. Super Admin API
  async getAdminDashboard() {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/dashboard`);
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const payments = getLocal('payments');
    const totalRevenue = payments.reduce((acc, curr) => acc + curr.amount, 0);
    return {
      totalRevenue,
      activeRestaurants: 2,
      pendingApproval: 1,
      activeSubscriptions: 2,
      systemHealth: "Optimal",
      paymentsLog: payments
    };
  },

  async getAdminRestaurants() {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/restaurants`);
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    return [
      getLocal('restaurant'),
      {
        id: "starbucks-mock",
        slug: "starbucks-mock",
        name: "Starbucks Elite",
        logo: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=150&auto=format&fit=crop&q=80",
        rating: 4.9,
        status: "Open"
      }
    ];
  },

  async updateAdminRestaurantStatus(id, status) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/restaurants/${id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const rest = getLocal('restaurant');
    if (rest.id === id) {
      rest.status = status;
      setLocal('restaurant', rest);
    }
    return { id, status };
  },

  async getAdminPlans() {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/plans`);
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    return getLocal('plans');
  },

  async addAdminPlan(planData) {
    const isOnline = await checkBackend();
    if (isOnline) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/plans`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(planData)
        });
        if (res.ok) return await res.json();
      } catch (e) {}
    }

    // Local Fallback
    const plans = getLocal('plans');
    const newPlan = {
      id: `plan-${planData.name.toLowerCase().replace(/ /g, '-')}`,
      ...planData
    };
    plans.push(newPlan);
    setLocal('plans', plans);
    return newPlan;
  }
};
