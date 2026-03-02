import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CategoryBar } from "@/components/CategoryBar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { Facebook, Instagram, MessageCircle } from "lucide-react";

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { products } = useStore();

  const filteredProducts = activeCategory 
    ? products.filter(p => p.categoryId === activeCategory)
    : products;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <CategoryBar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif text-muted-foreground">No products found in this category.</h2>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} productId={product.id} />
            ))}
          </div>
        )}
      </main>

      <footer className="bg-primary text-primary-foreground py-10 mt-auto border-t-[6px] border-secondary">
        <div className="container mx-auto px-4 flex flex-col items-center gap-6">
          <h2 className="text-2xl font-serif font-bold text-secondary">Madina Islamic Store</h2>
          
          <div className="flex items-center gap-6">
            <a href="https://api.whatsapp.com/send?phone=919897164885" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 hover:text-secondary transition-colors">
              <div className="bg-white/10 p-3 rounded-full">
                <MessageCircle className="w-6 h-6" />
              </div>
              <span className="text-sm">+91 9897164885</span>
            </a>
            
            <a href="#" className="flex flex-col items-center gap-2 hover:text-secondary transition-colors">
              <div className="bg-white/10 p-3 rounded-full">
                <Instagram className="w-6 h-6" />
              </div>
              <span className="text-sm">Instagram</span>
            </a>

            <a href="#" className="flex flex-col items-center gap-2 hover:text-secondary transition-colors">
              <div className="bg-white/10 p-3 rounded-full">
                <Facebook className="w-6 h-6" />
              </div>
              <span className="text-sm">Facebook</span>
            </a>
          </div>
          
          <p className="text-sm text-primary-foreground/60 mt-4">
            © {new Date().getFullYear()} Madina Islamic Store. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a 
        href="https://api.whatsapp.com/send?phone=919897164885" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
      >
        <MessageCircle className="w-8 h-8" />
      </a>

      <CartDrawer />
    </div>
  );
}