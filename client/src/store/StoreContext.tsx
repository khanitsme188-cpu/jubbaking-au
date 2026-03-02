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
  image: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

interface StoreContextType {
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (product: Omit<Product, 'id'>) => void;
  deleteProduct: (id: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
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
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedCategories = localStorage.getItem('madina_categories');
    const savedProducts = localStorage.getItem('madina_products');
    const savedCart = localStorage.getItem('madina_cart');

    if (savedCategories) setCategories(JSON.parse(savedCategories));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedCart) setCart(JSON.parse(savedCart));
    
    setIsLoaded(true);
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('madina_categories', JSON.stringify(categories));
      localStorage.setItem('madina_products', JSON.stringify(products));
      localStorage.setItem('madina_cart', JSON.stringify(cart));
    }
  }, [categories, products, cart, isLoaded]);

  const addCategory = (name: string) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setCategories([...categories, { id: newId, name }]);
  };

  const deleteCategory = (id: string) => {
    setCategories(categories.filter((c) => c.id !== id));
    // Optionally remove products associated? We'll leave them or they can be managed
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setProducts([...products, { ...product, id: newId }]);
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    setCart(cart.filter((c) => c.productId !== id));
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

  const clearCart = () => setCart([]);

  if (!isLoaded) return null;

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        cart,
        addCategory,
        deleteCategory,
        addProduct,
        deleteProduct,
        updateCartQuantity,
        clearCart,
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
