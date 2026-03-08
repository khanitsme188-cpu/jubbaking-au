import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CategoryBar } from "@/components/CategoryBar";
import { ProductCard } from "@/components/ProductCard";

import { Facebook, Instagram, ChevronLeft, ChevronRight, Clock, SlidersHorizontal, X, ChevronDown, MapPin, PhoneCall, BookOpen, Shirt, Star, Sparkles, Flower2, Heart, Gift, TreePalm, BookMarked, Gem } from "lucide-react";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

function HeroBannerCarousel() {
  const { banners } = useStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPausedRef = useRef(false);
  const touchStartRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeBanners = banners.filter(b => b.enabled).sort((a, b) => a.sortOrder - b.sortOrder);
  const count = activeBanners.length;

  useEffect(() => {
    if (currentSlide >= count && count > 0) {
      setCurrentSlide(0);
    }
  }, [count, currentSlide]);

  const goToNext = useCallback((targetIndex: number) => {
    if (isAnimating || count <= 1) return;
    setIsAnimating(true);
    setPrevSlide(currentSlide);
    setCurrentSlide(targetIndex);
    setTimeout(() => {
      setPrevSlide(null);
      setIsAnimating(false);
    }, 650);
  }, [count, currentSlide, isAnimating]);

  const advance = useCallback(() => {
    const next = (currentSlide + 1) % count;
    goToNext(next);
  }, [currentSlide, count, goToNext]);

  const startAutoPlay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (count <= 1) return;
    timerRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        setIsAnimating(prev => {
          if (prev) return prev;
          return prev;
        });
        const nextSlide = (currentSlide + 1) % count;
        goToNext(nextSlide);
      }
    }, 5000);
  }, [count, currentSlide, goToNext]);

  const autoPlayRef = useRef(startAutoPlay);
  autoPlayRef.current = startAutoPlay;

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (count <= 1) return;
    timerRef.current = setInterval(() => {
      if (!isPausedRef.current && !isAnimating) {
        setPrevSlide(currentSlide);
        setCurrentSlide(prev => (prev + 1) % count);
        setIsAnimating(true);
        setTimeout(() => {
          setPrevSlide(null);
          setIsAnimating(false);
        }, 650);
      }
    }, 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [count, currentSlide, isAnimating]);

  const handleNextClick = useCallback(() => {
    if (isAnimating || count <= 1) return;
    setIsAnimating(true);
    setPrevSlide(currentSlide);
    const next = (currentSlide + 1) % count;
    setCurrentSlide(next);
    setTimeout(() => {
      setPrevSlide(null);
      setIsAnimating(false);
    }, 650);
  }, [currentSlide, count, isAnimating]);

  const handlePrevClick = useCallback(() => {
    if (isAnimating || count <= 1) return;
    setIsAnimating(true);
    setPrevSlide(currentSlide);
    const prev = (currentSlide - 1 + count) % count;
    setCurrentSlide(prev);
    setTimeout(() => {
      setPrevSlide(null);
      setIsAnimating(false);
    }, 650);
  }, [currentSlide, count, isAnimating]);

  const handleDotClick = useCallback((idx: number) => {
    if (isAnimating || count <= 1 || idx === currentSlide) return;
    setIsAnimating(true);
    setPrevSlide(currentSlide);
    setCurrentSlide(idx);
    setTimeout(() => {
      setPrevSlide(null);
      setIsAnimating(false);
    }, 650);
  }, [currentSlide, count, isAnimating]);

  const handleMouseEnter = useCallback(() => { isPausedRef.current = true; }, []);
  const handleMouseLeave = useCallback(() => { isPausedRef.current = false; }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      touchStartRef.current = e.touches[0].clientX;
    }
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartRef.current === null || e.changedTouches.length === 0) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const startX = touchStartRef.current;
    const distance = startX - touchEndX;
    const threshold = 30;
    
    // Distance positive = swipe left (next), negative = swipe right (prev)
    if (distance > threshold) {
      handleNextClick();
    } else if (distance < -threshold) {
      handlePrevClick();
    }
    
    touchStartRef.current = null;
  }, [handleNextClick, handlePrevClick]);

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
          const isCurrent = idx === currentSlide;
          const isLeaving = idx === prevSlide;
          let transform = 'translateX(100%)';
          let opacity = 0;
          let zIndex = 1;

          if (isCurrent && prevSlide !== null) {
            transform = 'translateX(0%)';
            opacity = 1;
            zIndex = 3;
          } else if (isCurrent) {
            transform = 'translateX(0%)';
            opacity = 1;
            zIndex = 3;
          } else if (isLeaving) {
            transform = 'translateX(-100%)';
            opacity = 1;
            zIndex = 2;
          }

          return (
            <div
              key={banner.id}
              className="absolute inset-0 w-full h-full"
              style={{
                transform,
                opacity,
                zIndex,
                transition: (isCurrent || isLeaving) ? 'transform 600ms cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 600ms ease' : 'none',
                willChange: (isCurrent || isLeaving) ? 'transform, opacity' : 'auto',
              }}
            >
              <img
                src={banner.image}
                alt={`Banner ${idx + 1}`}
                className="w-full h-full"
                style={{ objectFit: 'contain', objectPosition: 'center' }}
                draggable={false}
                data-testid={`img-banner-${banner.id}`}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent z-[5] pointer-events-none" />
      </div>

      {count > 1 && (
        <>
          <button
            onClick={handlePrevClick}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 bg-black/40 hover:bg-black/70 active:scale-90 text-white rounded-full p-2 sm:p-3 transition-all duration-200 backdrop-blur-sm"
            aria-label="Previous slide"
            data-testid="button-banner-prev"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <button
            onClick={handleNextClick}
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
                onClick={() => handleDotClick(idx)}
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

const PRICE_RANGES = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ₹100", min: 0, max: 99 },
  { label: "₹100 - ₹300", min: 100, max: 300 },
  { label: "₹300 - ₹500", min: 300, max: 500 },
  { label: "₹500 - ₹1000", min: 500, max: 1000 },
  { label: "Above ₹1000", min: 1000, max: Infinity },
];

const DISCOUNT_RANGES = [
  { label: "Any Discount", min: 0 },
  { label: "10% & above", min: 10 },
  { label: "20% & above", min: 20 },
  { label: "30% & above", min: 30 },
  { label: "50% & above", min: 50 },
];

function ProductFilters({
  priceRange,
  setPriceRange,
  discountMin,
  setDiscountMin,
  inStockOnly,
  setInStockOnly,
  activeFilterCount,
  onClearAll,
}: {
  priceRange: number;
  setPriceRange: (v: number) => void;
  discountMin: number;
  setDiscountMin: (v: number) => void;
  inStockOnly: boolean;
  setInStockOnly: (v: boolean) => void;
  activeFilterCount: number;
  onClearAll: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full bg-white border-b border-border/50" data-testid="product-filters">
      <div className="container mx-auto px-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 py-3 text-sm font-medium text-foreground hover:text-primary transition-colors w-full sm:w-auto"
          data-testid="button-toggle-filters"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 ml-auto sm:ml-1 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="pb-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="flex flex-wrap gap-x-6 gap-y-4">
              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Price Range</label>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                  data-testid="select-price-range"
                >
                  {PRICE_RANGES.map((range, idx) => (
                    <option key={idx} value={idx}>{range.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[180px]">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Discount</label>
                <select
                  value={discountMin}
                  onChange={(e) => setDiscountMin(Number(e.target.value))}
                  className="w-full text-sm border border-border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                  data-testid="select-discount"
                >
                  {DISCOUNT_RANGES.map((range, idx) => (
                    <option key={idx} value={range.min}>{range.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end min-w-[160px]">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30 accent-primary"
                    data-testid="checkbox-in-stock"
                  />
                  <span className="text-sm font-medium text-foreground">In Stock Only</span>
                </label>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <button
                onClick={onClearAll}
                className="flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
                data-testid="button-clear-filters"
              >
                <X className="w-3.5 h-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState(0);
  const [discountMin, setDiscountMin] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const { products } = useStore();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (priceRange > 0) count++;
    if (discountMin > 0) count++;
    if (inStockOnly) count++;
    return count;
  }, [priceRange, discountMin, inStockOnly]);

  const clearAllFilters = () => {
    setPriceRange(0);
    setDiscountMin(0);
    setInStockOnly(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (activeCategory && p.categoryId !== activeCategory) return false;

      if (priceRange > 0) {
        const range = PRICE_RANGES[priceRange];
        if (p.sellingPrice < range.min || p.sellingPrice > range.max) return false;
      }

      if (discountMin > 0) {
        const disc = p.mrpPrice > p.sellingPrice
          ? Math.round(((p.mrpPrice - p.sellingPrice) / p.mrpPrice) * 100)
          : 0;
        if (disc < discountMin) return false;
      }

      if (inStockOnly && p.stock === 0) return false;

      return true;
    });
  }, [products, activeCategory, priceRange, discountMin, inStockOnly]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <HeroBannerCarousel />
      <CategoryBar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      <ProductFilters
        priceRange={priceRange}
        setPriceRange={setPriceRange}
        discountMin={discountMin}
        setDiscountMin={setDiscountMin}
        inStockOnly={inStockOnly}
        setInStockOnly={setInStockOnly}
        activeFilterCount={activeFilterCount}
        onClearAll={clearAllFilters}
      />

      <main id="products-section" className="flex-1 container mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground" data-testid="text-product-count">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif text-muted-foreground">No products found.</h2>
            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="mt-4 text-primary font-medium hover:underline"
                data-testid="button-clear-filters-empty"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} productId={product.id} />
            ))}
          </div>
        )}
      </main>


      <section id="about-section" className="bg-gradient-to-b from-white to-green-50/50 py-12 border-t-[6px] border-secondary">
        <div className="container mx-auto px-4 max-w-5xl">

          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-primary mb-4" data-testid="heading-about">About Madina Islamic Store</h2>
            <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto text-sm sm:text-base">
              Madina Islamic Store is a trusted Islamic shop in Nirmal providing authentic Islamic products for daily worship and Islamic lifestyle. Our aim is to make quality Islamic essentials easily available for the Muslim community.
            </p>
          </div>

          <div className="mb-10">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-primary text-center mb-6" data-testid="heading-what-we-provide">What We Provide</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { name: "Jubba / Thobes", icon: Shirt },
                { name: "Holy Qur'an", icon: BookOpen },
                { name: "Islamic Books", icon: BookMarked },
                { name: "Prayer Caps (Topi)", icon: Star },
                { name: "Prayer Mats", icon: Gem },
                { name: "Tasbeeh", icon: Heart },
                { name: "Attars & Islamic Perfumes", icon: Flower2 },
                { name: "Miswak", icon: Sparkles },
                { name: "Dates & Honey", icon: TreePalm },
                { name: "Qur'an Rehal (Stand)", icon: BookOpen },
                { name: "Islamic Gift Items & Accessories", icon: Gift },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center gap-3 bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-primary/10 hover:border-primary/30 hover:shadow-md transition-all"
                  data-testid={`item-provide-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                >
                  <div className="bg-primary/10 p-2 rounded-lg shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-foreground leading-tight">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-10">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-primary text-center mb-6" data-testid="heading-locations">Our Store Locations</h3>
            <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="bg-white rounded-xl p-5 shadow-sm border border-primary/10 text-center" data-testid="location-shop-1">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-bold text-primary text-sm mb-1">Shop 1</h4>
                <p className="font-semibold text-foreground text-sm">Madina Islamic Store</p>
                <p className="text-muted-foreground text-xs mt-1 leading-relaxed">Beside Kishan Hospital<br />Gulzar Market Road, Nirmal</p>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border border-primary/10 text-center" data-testid="location-shop-2">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-bold text-primary text-sm mb-1">Shop 2</h4>
                <p className="font-semibold text-foreground text-sm">Madina Islamic Store</p>
                <p className="text-muted-foreground text-xs mt-1 leading-relaxed">Opposite Jama Masjid Road<br />Nirmal</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-primary mb-4" data-testid="heading-contact-us">Contact Us</h3>
            <a
              href="tel:+919897164885"
              className="inline-flex items-center gap-3 bg-primary text-primary-foreground px-6 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all"
              data-testid="link-contact-phone"
            >
              <PhoneCall className="w-5 h-5" />
              <span className="font-semibold text-sm sm:text-base">9897164885</span>
            </a>
          </div>

        </div>
      </section>

      <footer id="footer-section" className="bg-primary text-primary-foreground py-10 mt-auto border-t-[6px] border-secondary">
        <div className="container mx-auto px-4 flex flex-col items-center gap-6">
          <h2 className="text-2xl font-serif font-bold text-secondary" data-testid="text-footer-title">Madina Islamic Store</h2>

          <div className="flex items-center gap-6">
            <a href="https://api.whatsapp.com/send?phone=919897164885" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 hover:text-secondary transition-colors">
              <div className="bg-white/10 p-3 rounded-full">
                <WhatsAppIcon className="w-6 h-6" />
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

          <a
            href="https://whatsapp.com/channel/0029VbCrX6XKGGGO5oWEhs2a"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] px-5 py-2.5 rounded-full transition-all hover:scale-105 group"
            data-testid="link-whatsapp-channel"
          >
            <WhatsAppIcon className="w-5 h-5 group-hover:animate-pulse" />
            <span className="text-sm font-medium">WhatsApp Channel</span>
          </a>

          <p className="text-sm text-primary-foreground/60 mt-4">
            &copy; {new Date().getFullYear()} Madina Islamic Store. All rights reserved.
          </p>
        </div>
      </footer>

      <a
        href="https://api.whatsapp.com/send?phone=919897164885"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-8 right-5 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center animate-bounce-gentle"
        data-testid="link-whatsapp-float"
        style={{
          animation: "whatsappFloat 3s ease-in-out infinite, whatsappPulse 2s ease-in-out infinite",
        }}
      >
        <WhatsAppIcon className="w-8 h-8" />
      </a>

      <style>{`
        @keyframes whatsappFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes whatsappPulse {
          0%, 100% { box-shadow: 0 4px 15px rgba(37, 211, 102, 0.4); }
          50% { box-shadow: 0 4px 25px rgba(37, 211, 102, 0.7); }
        }
      `}</style>

    </div>
  );
}
