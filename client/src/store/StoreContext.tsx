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
  sortOrder: number;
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
  addBanner: (image: string) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  toggleBanner: (id: string) => Promise<void>;
  updateBannerOrder: (id: string, sortOrder: number) => Promise<void>;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  saveOrder: (order: any) => Promise<string>;
  updateOrderStatus: (orderID: string, status: string) => Promise<void>;
  deleteOrder: (orderID: string) => Promise<void>;
  updatePaymentSettings: (settings: PaymentSettings) => Promise<void>;
  updateLogo: (url: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  addRecentlyViewed: (productId: string) => void;
  refreshRatings: () => Promise<void>;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshProducts: () => Promise<void>;
  refreshOrders: () => Promise<void>;
}

const ADMIN_PASSWORD = "adminirshad5285";

function getDeviceId(): string {
  let deviceId = localStorage.getItem('madina_device_id');
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem('madina_device_id', deviceId);
  }
  return deviceId;
}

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

function normalizeBanner(b: any): HeroBanner {
  return { id: b.id, image: b.image, enabled: b.enabled !== false, sortOrder: b.sortOrder ?? b.sort_order ?? 0 };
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
  const deviceId = useRef(getDeviceId());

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

  const fetchBanners = useCallback(async () => {
    try {
      const res = await fetch("/api/banners");
      if (res.ok) {
        const data = await res.json();
        setBanners(data.map(normalizeBanner));
      }
    } catch (err) {
      console.error("Failed to fetch banners:", err);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders", { headers: adminHeaders() });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.map((o: any) => ({
          orderID: o.orderID || o.order_id,
          date: o.createdAt || o.created_at || o.date,
          customerName: o.customerName || o.customer_name,
          address: o.address,
          nearbyMasjid: o.nearbyMasjid || o.nearby_masjid || "",
          mobile: o.phone || o.mobile,
          areaType: o.areaType || o.area_type || "",
          items: o.items,
          subtotal: o.subtotal,
          delivery: o.delivery || 0,
          discount: o.discount || 0,
          total: o.total,
          paymentMethod: o.paymentMethod || o.payment_method,
          paymentStatus: o.paymentStatus || o.payment_status || "Pending Payment",
        })));
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  }, []);

  const fetchStoreSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/store-settings");
      if (res.ok) {
        const data = await res.json();
        if (data.upiId || data.storeName || data.qrCode) {
          setPaymentSettings({
            upiId: data.upiId || "9897164885@upi",
            qrCode: data.qrCode || "",
            storeName: data.storeName || "Madina Islamic Store",
          });
        }
        if (data.logo) {
          setLogo(data.logo);
        }
      }
    } catch (err) {
      console.error("Failed to fetch store settings:", err);
    }
  }, []);

  const fetchWishlist = useCallback(async () => {
    try {
      const res = await fetch(`/api/wishlist/${deviceId.current}`);
      if (res.ok) {
        const data = await res.json();
        setWishlist(data);
      }
    } catch (err) {
      console.error("Failed to fetch wishlist:", err);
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
          case "BANNER_ADDED":
            setBanners(prev => {
              const exists = prev.some(b => b.id === msg.payload.id);
              if (exists) return prev;
              return [...prev, normalizeBanner(msg.payload)];
            });
            break;
          case "BANNER_UPDATED":
            setBanners(prev => prev.map(b => b.id === msg.payload.id ? normalizeBanner(msg.payload) : b));
            break;
          case "BANNER_DELETED":
            setBanners(prev => prev.filter(b => b.id !== msg.payload.id));
            break;
          case "SETTINGS_UPDATED":
            if (msg.payload.upiId || msg.payload.storeName) {
              setPaymentSettings({
                upiId: msg.payload.upiId || "9897164885@upi",
                qrCode: msg.payload.qrCode || "",
                storeName: msg.payload.storeName || "Madina Islamic Store",
              });
            }
            if (msg.payload.logo) {
              setLogo(msg.payload.logo);
            }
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
    const savedCart = localStorage.getItem('madina_cart');
    const savedRecent = localStorage.getItem('madina_recently_viewed');

    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent));

    Promise.all([
      fetchProducts(),
      fetchCategories(),
      fetchRatings(),
      fetchBanners(),
      fetchStoreSettings(),
      fetchWishlist(),
    ]).then(() => {
      setIsLoaded(true);
    });

    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [fetchProducts, fetchCategories, fetchRatings, fetchBanners, fetchStoreSettings, fetchWishlist, connectWebSocket]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('madina_cart', JSON.stringify(cart));
      localStorage.setItem('madina_recently_viewed', JSON.stringify(recentlyViewed));
    }
  }, [cart, recentlyViewed, isLoaded]);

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

  const addBanner = async (image: string) => {
    try {
      const res = await fetch("/api/banners", {
        method: "POST",
        headers: adminHeaders(),
        body: JSON.stringify({ image }),
      });
      if (res.ok) {
        const newBanner = await res.json();
        setBanners(prev => {
          const exists = prev.some(b => b.id === newBanner.id);
          if (exists) return prev;
          return [...prev, normalizeBanner(newBanner)];
        });
      }
    } catch (err) {
      console.error("Failed to add banner:", err);
    }
  };

  const deleteBanner = async (id: string) => {
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (res.ok) {
        setBanners(prev => prev.filter(b => b.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete banner:", err);
    }
  };

  const toggleBanner = async (id: string) => {
    const banner = banners.find(b => b.id === id);
    if (!banner) return;
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ enabled: !banner.enabled }),
      });
      if (res.ok) {
        const updated = await res.json();
        setBanners(prev => prev.map(b => b.id === id ? normalizeBanner(updated) : b));
      }
    } catch (err) {
      console.error("Failed to toggle banner:", err);
    }
  };

  const updateBannerOrder = async (id: string, sortOrder: number) => {
    try {
      const res = await fetch(`/api/banners/${id}`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ sortOrder }),
      });
      if (res.ok) {
        const updated = await res.json();
        setBanners(prev => {
          const newBanners = prev.map(b => b.id === id ? normalizeBanner(updated) : b);
          return newBanners.sort((a, b) => a.sortOrder - b.sortOrder);
        });
      }
    } catch (err) {
      console.error("Failed to update banner order:", err);
    }
  };

  const updatePaymentSettings = async (settings: PaymentSettings) => {
    try {
      const res = await fetch("/api/store-settings", {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({
          upiId: settings.upiId,
          qrCode: settings.qrCode,
          storeName: settings.storeName,
        }),
      });
      if (res.ok) {
        setPaymentSettings(settings);
      }
    } catch (err) {
      console.error("Failed to update payment settings:", err);
    }
  };

  const updateLogo = async (url: string) => {
    try {
      const res = await fetch("/api/store-settings", {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ logo: url }),
      });
      if (res.ok) {
        setLogo(url);
      }
    } catch (err) {
      console.error("Failed to update logo:", err);
    }
  };

  const toggleWishlist = async (productId: string) => {
    const isInWishlist = wishlist.includes(productId);
    try {
      if (isInWishlist) {
        await fetch(`/api/wishlist/${deviceId.current}/${productId}`, { method: "DELETE" });
        setWishlist(prev => prev.filter(id => id !== productId));
      } else {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId: deviceId.current, productId }),
        });
        setWishlist(prev => [...prev, productId]);
      }
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
    }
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

  const saveOrder = async (orderData: any) => {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: orderData.customerName,
          phone: orderData.mobile || orderData.phone,
          address: orderData.address,
          nearbyMasjid: orderData.nearbyMasjid || "",
          areaType: orderData.areaType || "",
          items: orderData.items,
          subtotal: orderData.subtotal,
          delivery: orderData.delivery || 0,
          discount: orderData.discount || 0,
          total: orderData.total,
          paymentMethod: orderData.paymentMethod,
          paymentStatus: orderData.paymentStatus || "Pending Payment",
        }),
      });
      if (res.ok) {
        const newOrder = await res.json();
        const orderID = newOrder.orderID || newOrder.order_id;
        setOrders(prev => [{
          orderID,
          date: newOrder.createdAt || newOrder.created_at || new Date().toLocaleString(),
          customerName: orderData.customerName,
          address: orderData.address,
          nearbyMasjid: orderData.nearbyMasjid || "",
          mobile: orderData.mobile || orderData.phone,
          areaType: orderData.areaType || "",
          items: orderData.items,
          subtotal: orderData.subtotal,
          delivery: orderData.delivery || 0,
          discount: orderData.discount || 0,
          total: orderData.total,
          paymentMethod: orderData.paymentMethod,
          paymentStatus: orderData.paymentStatus || "Pending Payment",
        }, ...prev]);
        return orderID;
      }
      throw new Error("Failed to save order");
    } catch (err) {
      console.error("Failed to save order:", err);
      throw err;
    }
  };

  const updateOrderStatus = async (orderID: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderID}/status`, {
        method: "PUT",
        headers: adminHeaders(),
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setOrders(prev => prev.map(o => o.orderID === orderID ? { ...o, paymentStatus: status } : o));
      }
    } catch (err) {
      console.error("Failed to update order status:", err);
    }
  };

  const deleteOrder = async (orderID: string) => {
    try {
      const res = await fetch(`/api/orders/${orderID}`, {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (res.ok) {
        setOrders(prev => prev.filter(o => o.orderID !== orderID));
      }
    } catch (err) {
      console.error("Failed to delete order:", err);
    }
  };

  const clearCart = () => setCart([]);

  const refreshProducts = async () => {
    await Promise.all([fetchProducts(), fetchCategories()]);
  };

  const refreshOrders = async () => {
    await fetchOrders();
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
        updateBannerOrder,
        updateCartQuantity,
        clearCart,
        saveOrder,
        updateOrderStatus,
        deleteOrder,
        updatePaymentSettings,
        updateLogo,
        toggleWishlist,
        addRecentlyViewed,
        refreshRatings,
        cartOpen,
        setCartOpen,
        refreshProducts,
        refreshOrders,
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
