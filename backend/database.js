// Mock database for multi-tenant QR Cafe SaaS
const initialRestaurants = [
  {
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
  {
    id: "starbucks-mock",
    slug: "starbucks-mock",
    name: "Starbucks Elite",
    logo: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=800&auto=format&fit=crop&q=80",
    rating: 4.9,
    status: "Open",
    address: "456 Coffee Blvd, Espresso District",
    phone: "+1 555-0120",
    cuisine: "Coffee, Bakery, Desserts"
  }
];

const initialCategories = [
  { id: "cat-coffee", restaurantId: "qr-cafe", name: "Coffee", icon: "☕" },
  { id: "cat-burgers", restaurantId: "qr-cafe", name: "Burgers", icon: "🍔" },
  { id: "cat-pizza", restaurantId: "qr-cafe", name: "Pizza", icon: "🍕" },
  { id: "cat-desserts", restaurantId: "qr-cafe", name: "Desserts", icon: "🍰" },
  { id: "cat-drinks", restaurantId: "qr-cafe", name: "Drinks", icon: "🥤" },
  
  { id: "cat-sb-coffee", restaurantId: "starbucks-mock", name: "Espresso Drinks", icon: "☕" },
  { id: "cat-sb-bakery", restaurantId: "starbucks-mock", name: "Bakery", icon: "🥐" }
];

const initialMenuItems = [
  // QR Cafe Items
  {
    id: "item-espresso",
    restaurantId: "qr-cafe",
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
    restaurantId: "qr-cafe",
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
    restaurantId: "qr-cafe",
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
    restaurantId: "qr-cafe",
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
    restaurantId: "qr-cafe",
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
    restaurantId: "qr-cafe",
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
  },
  {
    id: "item-matcha-latte",
    restaurantId: "qr-cafe",
    categoryId: "cat-drinks",
    name: "Ceremonial Iced Matcha Latte",
    description: "Pure Japanese Uji matcha whisked and poured over cold oat milk and ice.",
    price: 5.49,
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500&auto=format&fit=crop&q=80",
    video: "",
    available: true,
    rating: 4.6,
    isPopular: false,
    isRecommended: false
  }
];

const initialVideos = [
  {
    id: "reel-1",
    restaurantId: "qr-cafe",
    title: "Black Truffle Burger Sizzle",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-top-shot-of-a-juicy-hamburger-being-cut-33534-large.mp4",
    likes: 245,
    itemId: "item-burger-truffle",
    price: 12.99
  },
  {
    id: "reel-2",
    restaurantId: "qr-cafe",
    title: "Fresh Burrata Pizza Pull",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-putting-a-slice-of-pizza-on-a-plate-3023-large.mp4",
    likes: 512,
    itemId: "item-pizza-burrata",
    price: 15.99
  },
  {
    id: "reel-3",
    restaurantId: "qr-cafe",
    title: "Crafting Coffee Art",
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-coffee-maker-machine-filling-a-cup-23214-large.mp4",
    likes: 189,
    itemId: "item-espresso",
    price: 3.99
  }
];

const initialStaff = [
  { id: "staff-1", restaurantId: "qr-cafe", name: "Alex Johnson", role: "Manager", email: "alex@qrcafe.com" },
  { id: "staff-2", restaurantId: "qr-cafe", name: "Sarah Connor", role: "Kitchen Staff", email: "sarah@qrcafe.com" },
  { id: "staff-3", restaurantId: "qr-cafe", name: "Mike Tyson", role: "Waiter", email: "mike@qrcafe.com" },
  { id: "staff-4", restaurantId: "qr-cafe", name: "Emily Watson", role: "Cashier", email: "emily@qrcafe.com" }
];

const initialQRs = [
  { id: "qr-1", restaurantId: "qr-cafe", tableNo: "Table 1", scans: 142, lastScan: "2026-06-12T14:15:00Z" },
  { id: "qr-2", restaurantId: "qr-cafe", tableNo: "Table 2", scans: 98, lastScan: "2026-06-12T13:45:00Z" },
  { id: "qr-3", restaurantId: "qr-cafe", tableNo: "Table 3", scans: 215, lastScan: "2026-06-12T14:23:00Z" }
];

const initialOrders = [
  {
    id: "order-101",
    restaurantId: "qr-cafe",
    tableNo: "Table 3",
    items: [
      { id: "item-burger-truffle", name: "Black Truffle Burger", quantity: 1, price: 12.99 },
      { id: "item-espresso", name: "Premium Espresso", quantity: 2, price: 3.99 }
    ],
    subtotal: 20.97,
    tax: 1.68,
    total: 22.65,
    status: "Completed",
    createdAt: "2026-06-12T11:10:00Z",
    elapsedSeconds: 420
  },
  {
    id: "order-102",
    restaurantId: "qr-cafe",
    tableNo: "Table 1",
    items: [
      { id: "item-pizza-burrata", name: "Fresh Burrata & Prosciutto Pizza", quantity: 1, price: 15.99 },
      { id: "item-matcha-latte", name: "Ceremonial Iced Matcha Latte", quantity: 1, price: 5.49 }
    ],
    subtotal: 21.48,
    tax: 1.72,
    total: 23.20,
    status: "Ready",
    createdAt: "2026-06-12T14:10:00Z",
    elapsedSeconds: 900
  },
  {
    id: "order-103",
    restaurantId: "qr-cafe",
    tableNo: "Table 2",
    items: [
      { id: "item-burger-cheese", name: "Double Cheddar Smash", quantity: 2, price: 10.99 },
      { id: "item-lava-cake", name: "Molten Chocolate Lava Cake", quantity: 1, price: 7.99 }
    ],
    subtotal: 29.97,
    tax: 2.40,
    total: 32.37,
    status: "Processing",
    createdAt: "2026-06-12T14:20:00Z",
    elapsedSeconds: 300
  },
  {
    id: "order-104",
    restaurantId: "qr-cafe",
    tableNo: "Table 3",
    items: [
      { id: "item-espresso", name: "Premium Espresso", quantity: 1, price: 3.99 }
    ],
    subtotal: 3.99,
    tax: 0.32,
    total: 4.31,
    status: "Pending",
    createdAt: "2026-06-12T14:24:00Z",
    elapsedSeconds: 60
  }
];

const initialPlans = [
  { id: "plan-starter", name: "Starter Tier", price: 29, billing: "monthly", features: ["Up to 5 tables", "Standard Menu Creator", "Cashier Queue"] },
  { id: "plan-pro", name: "Pro Cafe Operator", price: 79, billing: "monthly", features: ["Unlimited tables", "AI Recommendations", "Socket.IO Real-time Kitchen", "Instagram Reels Mode", "Basic Analytics"] },
  { id: "plan-enterprise", name: "Enterprise Multi-Tenant", price: 199, billing: "monthly", features: ["Multiple locations", "White-label custom domain", "Full API access", "24/7 Priority Support", "Deep Analytics Charts"] }
];

const initialPayments = [
  { id: "pay-1", restaurantName: "QR Cafe - Gourmet Bistro", planName: "Pro Cafe Operator", amount: 79, date: "2026-06-01T10:00:00Z", status: "Success" },
  { id: "pay-2", restaurantName: "Starbucks Elite", planName: "Enterprise Multi-Tenant", amount: 199, date: "2026-06-03T09:12:00Z", status: "Success" }
];

// State manager class
class MockDB {
  constructor() {
    this.restaurants = [...initialRestaurants];
    this.categories = [...initialCategories];
    this.menuItems = [...initialMenuItems];
    this.videos = [...initialVideos];
    this.staff = [...initialStaff];
    this.qrs = [...initialQRs];
    this.orders = [...initialOrders];
    this.plans = [...initialPlans];
    this.payments = [...initialPayments];
    this.restaurantStatus = {
      "qr-cafe": { active: true, plan: "Pro Cafe Operator" },
      "starbucks-mock": { active: true, plan: "Enterprise Multi-Tenant" }
    };
  }

  getRestaurants() {
    return this.restaurants;
  }

  getRestaurant(slug) {
    return this.restaurants.find(r => r.slug === slug);
  }

  getMenu(restaurantId) {
    const categories = this.categories.filter(c => c.restaurantId === restaurantId);
    const items = this.menuItems.filter(i => i.restaurantId === restaurantId);
    const reels = this.videos.filter(v => v.restaurantId === restaurantId);
    return { categories, items, reels };
  }

  createOrder(restaurantId, tableNo, cartItems) {
    const orderItems = cartItems.map(cartItem => {
      const dbItem = this.menuItems.find(i => i.id === cartItem.id);
      return {
        id: cartItem.id,
        name: dbItem ? dbItem.name : cartItem.name,
        quantity: cartItem.quantity,
        price: dbItem ? dbItem.price : cartItem.price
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
      status: "Pending",
      createdAt: new Date().toISOString(),
      elapsedSeconds: 0
    };

    this.orders.push(newOrder);
    
    // Update QR scan count
    const qr = this.qrs.find(q => q.restaurantId === restaurantId && q.tableNo === tableNo);
    if (qr) {
      qr.scans += 1;
      qr.lastScan = new Date().toISOString();
    }

    return newOrder;
  }

  getOrder(orderId) {
    return this.orders.find(o => o.id === orderId);
  }

  updateOrderStatus(orderId, status) {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      return order;
    }
    return null;
  }

  getDashboardStats(restaurantId) {
    const restOrders = this.orders.filter(o => o.restaurantId === restaurantId);
    const todayOrders = restOrders.filter(o => o.createdAt.startsWith("2026-06-12") || o.createdAt.startsWith(new Date().toISOString().slice(0, 10)));
    
    const revenueToday = todayOrders
      .filter(o => o.status === "Completed")
      .reduce((acc, curr) => acc + curr.total, 0);

    const pendingCount = restOrders.filter(o => o.status === "Pending" || o.status === "Processing").length;
    const completedCount = restOrders.filter(o => o.status === "Completed").length;
    
    const itemCounts = {};
    restOrders.forEach(o => {
      o.items.forEach(it => {
        itemCounts[it.name] = (itemCounts[it.name] || 0) + it.quantity;
      });
    });

    const topSelling = Object.keys(itemCounts)
      .map(name => ({ name, quantity: itemCounts[name] }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);

    return {
      revenueToday: parseFloat(revenueToday.toFixed(2)),
      ordersTodayCount: todayOrders.length,
      pendingOrdersCount: pendingCount,
      completedOrdersCount: completedCount,
      customerCountToday: todayOrders.length + 8,
      topSellingItems: topSelling
    };
  }

  getAdminStats() {
    const totalRevenue = this.payments.reduce((acc, curr) => acc + curr.amount, 0);
    const activeRestCount = this.restaurants.length;
    return {
      totalRevenue,
      activeRestaurants: activeRestCount,
      pendingApproval: 1,
      activeSubscriptions: this.restaurants.length,
      systemHealth: "Optimal",
      paymentsLog: this.payments
    };
  }
}

module.exports = new MockDB();
