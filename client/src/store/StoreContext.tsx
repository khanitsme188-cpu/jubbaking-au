import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  mrpPrice: number;
  sellingPrice: number;
  categoryId: string;
  images: string[];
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

interface StoreContextType {
  categories: Category[];
  products: Product[];
  banners: HeroBanner[];
  cart: CartItem[];
  orders: Order[];
  paymentSettings: PaymentSettings;
  logo: string;
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;
  addBanner: (image: string) => void;
  deleteBanner: (id: string) => void;
  toggleBanner: (id: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  saveOrder: (order: any) => string;
  updateOrderStatus: (orderID: string, status: string) => void;
  updatePaymentSettings: (settings: PaymentSettings) => void;
  updateLogo: (url: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

const defaultCategories: Category[] = [
  { id: '1', name: 'Attar' },
  { id: '2', name: 'Prayer Caps' },
  { id: '3', name: 'Islamic Books' },
  { id: '4', name: 'Dates & Honey' },
];

const defaultProducts: Product[] = [
  { id: '1', name: 'Premium Oudh Attar', price: 250, mrpPrice: 350, sellingPrice: 250, categoryId: '1', images: ['https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&q=80&w=400&h=400'] },
  { id: '2', name: 'White Kufi Cap', price: 100, mrpPrice: 150, sellingPrice: 100, categoryId: '2', images: ['https://images.unsplash.com/photo-1584026367329-873b223010c2?auto=format&fit=crop&q=80&w=400&h=400'] },
  { id: '3', name: 'Ajwa Dates 500g', price: 600, mrpPrice: 800, sellingPrice: 600, categoryId: '4', images: ['https://images.unsplash.com/photo-1581331474665-a0b6e92e591d?auto=format&fit=crop&q=80&w=400&h=400'] },
  { id: '4', name: 'Seerat-un-Nabi Book', price: 350, mrpPrice: 450, sellingPrice: 350, categoryId: '3', images: ['https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400'] },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({ upiId: "9897164885@upi", qrCode: "", storeName: "Madina Islamic Store" });
  const [logo, setLogo] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedCategories = localStorage.getItem('madina_categories');
    const savedProducts = localStorage.getItem('madina_products');
    const savedBanners = localStorage.getItem('madina_banners');
    const savedCart = localStorage.getItem('madina_cart');
    const savedOrders = localStorage.getItem('madina_orders');
    const savedPayment = localStorage.getItem('madina_payment_settings');
    const savedLogo = localStorage.getItem('madina_logo');

    if (savedCategories) setCategories(JSON.parse(savedCategories));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedBanners) setBanners(JSON.parse(savedBanners));
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedPayment) {
      const parsed = JSON.parse(savedPayment);
      setPaymentSettings({ storeName: "Madina Islamic Store", ...parsed });
    }
    if (savedLogo) setLogo(savedLogo);

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('madina_categories', JSON.stringify(categories));
      localStorage.setItem('madina_products', JSON.stringify(products));
      localStorage.setItem('madina_banners', JSON.stringify(banners));
      localStorage.setItem('madina_cart', JSON.stringify(cart));
      localStorage.setItem('madina_orders', JSON.stringify(orders));
      localStorage.setItem('madina_payment_settings', JSON.stringify(paymentSettings));
      localStorage.setItem('madina_logo', logo);
    }
  }, [categories, products, banners, cart, orders, paymentSettings, logo, isLoaded]);

  const addCategory = (name: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setCategories([...categories, { id: newId, name }]);
  };

  const deleteCategory = (id: string) => {
    setCategories(categories.filter((c) => c.id !== id));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setProducts([...products, { ...product, id: newId }]);
  };

  const updateProduct = (id: string, updates: Partial<Omit<Product, 'id'>>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    setCart(cart.filter((c) => c.productId !== id));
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

  const updateCartQuantity = (productId: string, delta: number) => {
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
        cartOpen,
        setCartOpen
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
