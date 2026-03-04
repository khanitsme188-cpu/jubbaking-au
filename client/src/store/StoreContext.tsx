import React, { createContext, useContext, useEffect, useState, useRef, useCallback, ReactNode } from 'react';

export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  description?: string;
  price: number;
  mrpPrice: number;
  sellingPrice: number;
  categoryId: string;
  images: string[];
  stock?: number;
  createdAt?: string;
};

export type HeroBanner = {
  id: string;
  image: string;
  enabled: boolean;
};

type CartItem = {
  productId: string;
  quantity: number;
};

type Order = {
  orderID: string;
  date: string;
  customerName: string;
  address: string;
  nearbyMasjid?: string;
  mobile: string;
  areaType: string;
  items: { productId: string; quantity: number; name: string; price: number }[];
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
};

export type PaymentSettings = {
  upiId: string;
  qrCode: string;
  storeName: string;
};

export type ProductRating = {
  avg: number;
  count: number;
};

interface StoreContextType {
  categories: Category[];
  products: Product[];
  banners: HeroBanner[];
  cart: CartItem[];
  orders: Order[];
  paymentSettings: PaymentSettings;
  logo: string;
  wishlist: string[];
  recentlyViewed: string[];
  ratings: Record<string, ProductRating>;
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Omit<Product, 'id'>>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addBanner: (image: string) => void;
  deleteBanner: (id: string) => void;
  toggleBanner: (id: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  saveOrder: (order: any) => string;
  updateOrderStatus: (orderID: string, status: string) => void;
  updatePaymentSettings: (settings: PaymentSettings) => void;
  updateLogo: (url: string) => void;
  toggleWishlist: (productId: string) => void;
  addRecentlyViewed: (productId: string) => void;
  refreshRatings: () => Promise<void>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshProducts: () => Promise<void>;
}

const ADMIN_PASSWORD = "adminirshad5285";

function adminHeaders() {
  return {
    "Content-Type": "application/json",
    "x-admin-password": ADMIN_PASSWORD,
  };
}

function normalizeProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    description: p.description || "",
    price: p.sellingPrice || p.selling_price || p.price || 0,
    mrpPrice: p.mrpPrice || p.mrp_price || p.price || 0,
    sellingPrice: p.sellingPrice || p.selling_price || p.price || 0,
    categoryId: p.categoryId || p.category_id || "",
    images: p.images || [],
    stock: p.stock,
    createdAt: p.createdAt || p.created_at,
  };
}

function normalizeCategory(c: any): Category {
  return { id: c.id, name: c.name };
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({ upiId: "9897164885@upi", qrCode: "", storeName: "Madina Islamic Store" });
  const [logo, setLogo] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Record<string, ProductRating>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.map(normalizeProduct));
      }
    } catch (err) {
      console.error("Failed to fetch products:", err);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.map(normalizeCategory));
      }
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }, []);

  const fetchRatings = useCallback(async () => {
    try {
      const res = await fetch("/api/ratings");
      if (res.ok) {
        const data = await res.json();
        setRatings(data);
      }
    } catch (err) {
      console.error("Failed to fetch ratings:", err);
    }
  }, []);

  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onopen = () => {
      console.log("[ws] connected");
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        switch (msg.type) {
          case "PRODUCT_ADDED":
            setProducts(prev => {
              const exists = prev.some(p => p.id === msg.payload.id);
              if (exists) return prev;
              return [...prev, normalizeProduct(msg.payload)];
            });
            break;
          case "PRODUCT_UPDATED":
            setProducts(prev => prev.map(p => p.id === msg.payload.id ? normalizeProduct(msg.payload) : p));
            break;
          case "PRODUCT_DELETED":
            setProducts(prev => prev.filter(p => p.id !== msg.payload.id));
            break;
          case "CATEGORY_ADDED":
            setCategories(prev => {
              const exists = prev.some(c => c.id === msg.payload.id);
              if (exists) return prev;
              return [...prev, normalizeCategory(msg.payload)];
            });
            break;
          case "CATEGORY_DELETED":
            setCategories(prev => prev.filter(c => c.id !== msg.payload.id));
            break;
        }
      } catch {}
    };

    ws.onclose = () => {
      console.log("[ws] disconnected, reconnecting in 3s...");
      reconnectTimerRef.current = setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };

    wsRef.current = ws;
  }, []);

  useEffect(() => {
    const savedBanners = localStorage.getItem('madina_banners');
    const savedCart = localStorage.getItem('madina_cart');
    const savedOrders = localStorage.getItem('madina_orders');
    const savedPayment = localStorage.getItem('madina_payment_settings');
    const savedLogo = localStorage.getItem('madina_logo');
    const savedWishlist = localStorage.getItem('madina_wishlist');
    const savedRecent = localStorage.getItem('madina_recently_viewed');

    if (savedBanners) setBanners(JSON.parse(savedBanners));
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedPayment) {
      const parsed = JSON.parse(savedPayment);
      setPaymentSettings({ storeName: "Madina Islamic Store", ...parsed });
    }
    if (savedLogo) setLogo(savedLogo);
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));

    Promise.all([fetchProducts(), fetchCategories(), fetchRatings()]).then(() => {
      setIsLoaded(true);
    });

    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [fetchProducts, fetchCategories, fetchRatings, connectWebSocket]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('madina_banners', JSON.stringify(banners));
      localStorage.setItem('madina_cart', JSON.stringify(cart));
      localStorage.setItem('madina_orders', JSON.stringify(orders));
      localStorage.setItem('madina_payment_settings', JSON.stringify(paymentSettings));
      localStorage.setItem('madina_logo', logo);
      localStorage.setItem('madina_wishlist', JSON.stringify(wishlist));
      localStorage.setItem('madina_recently_viewed', JSON.stringify(recentlyViewed));
    }
  }, [banners, cart, orders, paymentSettings, logo, wishlist, recentlyViewed, isLoaded]);

  const addCategory = async (name: string) => {
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const cat = await res.json();
        setCategories(prev => {
          const exists = prev.some(c => c.id === cat.id);
          if (exists) return prev;
          return [...prev, normalizeCategory(cat)];
        });
      }
    } catch (err) {
      console.error("Failed to add category:", err);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (res.ok) {
        setCategories(prev => prev.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete category:", err);
    }
  };

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify({
          name: product.name,
          description: product.description || "",
          categoryId: product.categoryId,
          mrpPrice: product.mrpPrice || product.sellingPrice || product.price,
          sellingPrice: product.sellingPrice || product.price,
          images: product.images || [],
          stock: product.stock ?? -1,
        }),
      });
      if (res.ok) {
        const newProduct = await res.json();
        setProducts(prev => {
          const exists = prev.some(p => p.id === newProduct.id);
          if (exists) return prev;
          return [...prev, normalizeProduct(newProduct)];
        });
      }
    } catch (err) {
      console.error("Failed to add product:", err);
    }
  };

  const updateProduct = async (id: string, updates: Partial<Omit<Product, 'id'>>) => {
    try {
      const body: any = {};
      if (updates.name !== undefined) body.name = updates.name;
      if (updates.description !== undefined) body.description = updates.description;
      if (updates.categoryId !== undefined) body.categoryId = updates.categoryId;
      if (updates.mrpPrice !== undefined) body.mrpPrice = updates.mrpPrice;
      if (updates.sellingPrice !== undefined) body.sellingPrice = updates.sellingPrice;
      if (updates.images !== undefined) body.images = updates.images;
      if (updates.stock !== undefined) body.stock = updates.stock;

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts(prev => prev.map(p => p.id === id ? normalizeProduct(updated) : p));
      }
    } catch (err) {
      console.error("Failed to update product:", err);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        setCart(prev => prev.filter(c => c.productId !== id));
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  const addBanner = (image: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setBanners(prev => [...prev, { id: newId, image, enabled: true }]);
  };

  const deleteBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
  };

  const toggleBanner = (id: string) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, enabled: !b.enabled } : b));
  };

  const updatePaymentSettings = (settings: PaymentSettings) => {
    setPaymentSettings(settings);
  };

  const updateLogo = (url: string) => {
    setLogo(url);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const addRecentlyViewed = (productId: string) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(id => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  };

  const refreshRatings = async () => {
    await fetchRatings();
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    const product = products.find(p => p.id === productId);
    if (product && product.stock === 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const newQuantity = existing.quantity + delta;
        if (newQuantity <= 0) {
          return prev.filter((item) => item.productId !== productId);
        }
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: newQuantity } : item
        );
      } else if (delta > 0) {
        return [...prev, { productId, quantity: delta }];
      }
      return prev;
    });
  };

  const saveOrder = (orderData: any) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0].replace(/-/g, '');

    const lastCounter = parseInt(localStorage.getItem('madina_order_counter') || '0');
    const newCounter = lastCounter + 1;
    localStorage.setItem('madina_order_counter', newCounter.toString());

    const orderID = `MIS-${dateStr}-${newCounter.toString().padStart(4, '0')}`;
    const newOrder = {
      ...orderData,
      orderID,
      date: now.toLocaleString(),
      paymentStatus: orderData.paymentStatus || "Pending Payment",
    };

    setOrders(prev => [newOrder, ...prev]);
    return orderID;
  };

  const updateOrderStatus = (orderID: string, status: string) => {
    setOrders(prev => prev.map(o => o.orderID === orderID ? { ...o, paymentStatus: status } : o));
  };

  const clearCart = () => setCart([]);

  const refreshProducts = async () => {
    await Promise.all([fetchProducts(), fetchCategories()]);
  };

  if (!isLoaded) return null;

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        banners,
        cart,
        orders,
        paymentSettings,
        logo,
        wishlist,
        recentlyViewed,
        ratings,
        addCategory,
        deleteCategory,
        addProduct,
        updateProduct,
        deleteProduct,
        addBanner,
        deleteBanner,
        toggleBanner,
        updateCartQuantity,
        clearCart,
        saveOrder,
        updateOrderStatus,
        updatePaymentSettings,
        updateLogo,
        toggleWishlist,
        addRecentlyViewed,
        refreshRatings,
        cartOpen,
        setCartOpen,
        refreshProducts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
