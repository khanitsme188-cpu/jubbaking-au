import { useState, useEffect, useRef, useCallback } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CategoryBar } from "@/components/CategoryBar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { Facebook, Instagram, MessageCircle, ChevronLeft, ChevronRight, Clock } from "lucide-react";

function HeroBannerCarousel() {
  const { banners } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPausedRef = useRef(false);
  const lockRef = useRef(false);
  const touchStartRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeBanners = banners.filter(b => b.enabled);
  const count = activeBanners.length;

  useEffect(() => {
    if (currentSlide >= count && count > 0) {
      setCurrentSlide(0);
    }
  }, [count, currentSlide]);

  const goTo = useCallback((index: number) => {
    if (lockRef.current || count <= 1) return;
    lockRef.current = true;
    setCurrentSlide(index);
    setTimeout(() => { lockRef.current = false; }, 450);
  }, [count]);

  const goNext = useCallback(() => {
    setCurrentSlide(prev => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setCurrentSlide(prev => (prev - 1 + count) % count);
  }, [count]);

  const startAutoPlay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (count <= 1) return;
    timerRef.current = setInterval(() => {
      if (!isPausedRef.current && !lockRef.current) {
        setCurrentSlide(prev => (prev + 1) % count);
      }
    }, 5000);
  }, [count]);

  useEffect(() => {
    startAutoPlay();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [startAutoPlay]);

  const handleManualNav = useCallback((index: number) => {
    goTo(index);
    startAutoPlay();
  }, [goTo, startAutoPlay]);

  const handlePrev = useCallback(() => {
    if (lockRef.current) return;
    lockRef.current = true;
    goPrev();
    startAutoPlay();
    setTimeout(() => { lockRef.current = false; }, 450);
  }, [goPrev, startAutoPlay]);

  const handleNext = useCallback(() => {
    if (lockRef.current) return;
    lockRef.current = true;
    goNext();
    startAutoPlay();
    setTimeout(() => { lockRef.current = false; }, 450);
  }, [goNext, startAutoPlay]);

  const handleMouseEnter = useCallback(() => { isPausedRef.current = true; }, []);
  const handleMouseLeave = useCallback(() => { isPausedRef.current = false; }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartRef.current === null) return;
    const diff = touchStartRef.current - e.changedTouches[0].clientX;
    const threshold = 50;
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartRef.current = null;
  }, [handleNext, handlePrev]);

  if (count === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden bg-black select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-testid="hero-banner-carousel"
    >
      <div className="relative w-full h-[50vh] sm:h-[55vh] md:h-[65vh] lg:h-[70vh]">
        {activeBanners.map((banner, idx) => {
          const isActive = idx === currentSlide;
          return (
            <div
              key={banner.id}
              className="absolute inset-0 w-full h-full will-change-[opacity,transform]"
              style={{
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'scale(1)' : 'scale(1.03)',
                transition: 'opacity 400ms ease-in-out, transform 400ms ease-in-out',
                zIndex: isActive ? 2 : 1,
                pointerEvents: isActive ? 'auto' : 'none',
              }}
            >
              <img
                src={banner.image}
                alt={`Banner ${idx + 1}`}
                className="w-full h-full"
                style={{ objectFit: 'cover', objectPosition: 'center' }}
                draggable={false}
                data-testid={`img-banner-${banner.id}`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent z-[3] pointer-events-none" />
      </div>

      {count > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/70 active:scale-90 text-white rounded-full p-2 sm:p-3 transition-all duration-200 backdrop-blur-sm"
            aria-label="Previous slide"
            data-testid="button-banner-prev"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/70 active:scale-90 text-white rounded-full p-2 sm:p-3 transition-all duration-200 backdrop-blur-sm"
            aria-label="Next slide"
            data-testid="button-banner-next"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-3 z-10">
            {activeBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => handleManualNav(idx)}
                aria-label={`Go to slide ${idx + 1}`}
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

function RecentlyViewedSection() {
  const { recentlyViewed, products } = useStore();

  const recentProducts = recentlyViewed
    .map(id => products.find(p => p.id === id))
    .filter(Boolean);

  if (recentProducts.length === 0) return null;

  return (
    <section className="container mx-auto px-4 py-8 border-t border-border/50">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-serif font-bold text-foreground" data-testid="heading-recently-viewed-home">Recently Viewed</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {recentProducts.map((p: any) => (
          <ProductCard key={p.id} productId={p.id} />
        ))}
      </div>
    </section>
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

      <RecentlyViewedSection />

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
