import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Category = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  images: string[];
};

export type HeroBanner = {
  id: string;
  image: string;
  enabled: boolean;
};

interface StoreContextType {
  categories: Category[];
  products: Product[];
  banners: HeroBanner[];
  cart: CartItem[];
  paymentSettings: { upiId: string; qrCode: string };
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  deleteProduct: (id: string) => void;
  addBanner: (image: string) => void;
  deleteBanner: (id: string) => void;
  toggleBanner: (id: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  saveOrder: (order: any) => string;
  updatePaymentSettings: (settings: { upiId: string; qrCode: string }) => void;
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
  { id: '1', name: 'Premium Oudh Attar', price: 250, categoryId: '1', image: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&q=80&w=400&h=400' },
  { id: '2', name: 'White Kufi Cap', price: 100, categoryId: '2', image: 'https://images.unsplash.com/photo-1584026367329-873b223010c2?auto=format&fit=crop&q=80&w=400&h=400' },
  { id: '3', name: 'Ajwa Dates 500g', price: 600, categoryId: '4', image: 'https://images.unsplash.com/photo-1581331474665-a0b6e92e591d?auto=format&fit=crop&q=80&w=400&h=400' },
  { id: '4', name: 'Seerat-un-Nabi Book', price: 350, categoryId: '3', image: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400' },
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [products, setProducts] = useState<Product[]>(defaultProducts.map(p => ({ ...p, images: [p.image || ""] })));
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentSettings, setPaymentSettings] = useState({ upiId: "9897164885@upi", qrCode: "" });
  const [cartOpen, setCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedCategories = localStorage.getItem('madina_categories');
    const savedProducts = localStorage.getItem('madina_products');
    const savedBanners = localStorage.getItem('madina_banners');
    const savedCart = localStorage.getItem('madina_cart');
    const savedOrders = localStorage.getItem('madina_orders');
    const savedPayment = localStorage.getItem('madina_payment_settings');

    if (savedCategories) setCategories(JSON.parse(savedCategories));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedBanners) setBanners(JSON.parse(savedBanners));
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedPayment) setPaymentSettings(JSON.parse(savedPayment));
    
    setIsLoaded(true);
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('madina_categories', JSON.stringify(categories));
      localStorage.setItem('madina_products', JSON.stringify(products));
      localStorage.setItem('madina_banners', JSON.stringify(banners));
      localStorage.setItem('madina_cart', JSON.stringify(cart));
      localStorage.setItem('madina_orders', JSON.stringify(orders));
      localStorage.setItem('madina_payment_settings', JSON.stringify(paymentSettings));
    }
  }, [categories, products, banners, cart, orders, paymentSettings, isLoaded]);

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

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    setCart(cart.filter((c) => c.productId !== id));
  };

  const addBanner = (image: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setBanners(prev => [...(prev || []), { id: newId, image, enabled: true }]);
  };

  const deleteBanner = (id: string) => {
    setBanners(prev => (prev || []).filter(b => b.id !== id));
  };

  const toggleBanner = (id: string) => {
    setBanners(prev => (prev || []).map(b => b.id === id ? { ...b, enabled: !b.enabled } : b));
  };

  const updatePaymentSettings = (settings: { upiId: string; qrCode: string }) => {
    setPaymentSettings(settings);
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
    };
    
    setOrders(prev => [newOrder, ...(prev || [])]);
    return orderID;
  };

  const clearCart = () => setCart([]);

  if (!isLoaded) return null;

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        banners: banners || [],
        cart,
        orders: orders || [],
        paymentSettings,
        addCategory,
        deleteCategory,
        addProduct,
        deleteProduct,
        addBanner: addBanner || (() => {}),
        deleteBanner: deleteBanner || (() => {}),
        toggleBanner: toggleBanner || (() => {}),
        updateCartQuantity,
        clearCart,
        saveOrder,
        updatePaymentSettings,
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
