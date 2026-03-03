import { useState, useEffect } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CategoryBar } from "@/components/CategoryBar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { Facebook, Instagram, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";

function HeroBannerCarousel() {
  const { banners } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const activeBanners = banners.filter(b => b.enabled);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      goToSlide((currentSlide + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeBanners.length, currentSlide]);

  useEffect(() => {
    if (currentSlide >= activeBanners.length && activeBanners.length > 0) {
      setCurrentSlide(0);
    }
  }, [activeBanners.length, currentSlide]);

  const goToSlide = (index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide(index);
    setTimeout(() => setIsTransitioning(false), 800);
  };

  if (activeBanners.length === 0) return null;

  return (
    <div
      className="relative w-full overflow-hidden bg-black"
      style={{ maxWidth: "100vw" }}
      data-testid="hero-banner-carousel"
    >
      <div className="relative w-full h-[50vh] sm:h-[55vh] md:h-[65vh] lg:h-[70vh]">
        {activeBanners.map((banner, idx) => (
          <div
            key={banner.id}
            className="absolute inset-0 w-full h-full"
            style={{
              opacity: idx === currentSlide ? 1 : 0,
              transform: idx === currentSlide ? 'scale(1)' : 'scale(1.05)',
              transition: 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out',
              zIndex: idx === currentSlide ? 1 : 0,
            }}
          >
            <img
              src={banner.image}
              alt={`Banner ${idx + 1}`}
              className="w-full h-full"
              style={{
                objectFit: 'cover',
                objectPosition: 'center',
              }}
              draggable={false}
              data-testid={`img-banner-${banner.id}`}
            />
          </div>
        ))}

        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent z-[2] pointer-events-none" />
      </div>

      {activeBanners.length > 1 && (
        <>
          <button
            onClick={() => goToSlide((currentSlide - 1 + activeBanners.length) % activeBanners.length)}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/70 text-white rounded-full p-2 sm:p-3 transition-all duration-200 backdrop-blur-sm"
            data-testid="button-banner-prev"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button
            onClick={() => goToSlide((currentSlide + 1) % activeBanners.length)}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/70 text-white rounded-full p-2 sm:p-3 transition-all duration-200 backdrop-blur-sm"
            data-testid="button-banner-next"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3 z-10">
            {activeBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToSlide(idx)}
                className={`rounded-full transition-all duration-300 ${
                  idx === currentSlide
                    ? 'bg-white w-6 sm:w-8 h-2.5 sm:h-3'
                    : 'bg-white/50 hover:bg-white/70 w-2.5 sm:w-3 h-2.5 sm:h-3'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { products } = useStore();

  const filteredProducts = activeCategory
    ? products.filter(p => p.categoryId === activeCategory)
    : products;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <HeroBannerCarousel />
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
          <h2 className="text-2xl font-serif font-bold text-secondary" data-testid="text-footer-title">Madina Islamic Store</h2>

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
            &copy; {new Date().getFullYear()} Madina Islamic Store. All rights reserved.
          </p>
        </div>
      </footer>

      <a
        href="https://api.whatsapp.com/send?phone=919897164885"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        data-testid="link-whatsapp-float"
      >
        <MessageCircle className="w-8 h-8" />
      </a>

      <CartDrawer />
    </div>
  );
}
