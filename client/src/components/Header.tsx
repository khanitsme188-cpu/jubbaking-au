import { useState, useRef, useEffect } from "react";
import { useStore } from "@/store/StoreContext";
import { Link, useLocation } from "wouter";
import { ShoppingCart, ShieldCheck, Heart, Search, X } from "lucide-react";
import { Button } from "./ui/button";

export function Header() {
  const { cart, setCartOpen, logo, wishlist, products, categories } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [, navigate] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim().length >= 2
    ? products.filter(p => {
        const q = searchQuery.toLowerCase();
        const catName = categories.find(c => c.id === p.categoryId)?.name || "";
        return (
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      }).slice(0, 8)
    : [];

  const handleResultClick = (productId: string) => {
    setSearchQuery("");
    setShowResults(false);
    navigate(`/product/${productId}`);
  };

  const discount = (p: any) => {
    if (p.mrpPrice > p.sellingPrice) {
      return Math.round(((p.mrpPrice - p.sellingPrice) / p.mrpPrice) * 100);
    }
    return 0;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-white hover:bg-white/10 hidden sm:flex" data-testid="link-admin">
              <ShieldCheck className="w-4 h-4 mr-2" />
              Admin
            </Button>
          </Link>
          <Link href="/admin" className="sm:hidden text-primary-foreground/80 hover:text-white p-2">
            <ShieldCheck className="w-5 h-5" />
          </Link>
        </div>

        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity">
            {logo && (
              <img src={logo} alt="Madina Islamic Store" className="h-10 w-10 rounded-full object-cover border-2 border-secondary" data-testid="img-logo" />
            )}
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-secondary tracking-wide text-center" data-testid="text-store-name">
              MADINA ISLAMIC STORE
            </h1>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <Link href="/wishlist">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-primary-foreground hover:bg-white/10"
              data-testid="button-open-wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 -mt-1 -mr-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm" data-testid="text-wishlist-count">
                  {wishlistCount}
                </span>
              )}
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            className="relative text-primary-foreground hover:bg-white/10"
            onClick={() => setCartOpen(true)}
            data-testid="button-open-cart"
          >
            <ShoppingCart className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 -mt-1 -mr-1 bg-secondary text-primary text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm" data-testid="text-cart-count">
                {totalItems}
              </span>
            )}
          </Button>
        </div>
      </div>

      <div className="bg-primary/90 border-t border-white/10 px-4 pb-3 pt-1">
        <div className="container mx-auto max-w-xl" ref={searchRef}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              placeholder="Search products..."
              className="w-full pl-10 pr-10 py-2.5 rounded-full bg-white text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-secondary shadow-sm"
              data-testid="input-search"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setShowResults(false);
                  inputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                data-testid="button-clear-search"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {showResults && searchQuery.trim().length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-border max-h-80 overflow-y-auto z-50">
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground text-sm" data-testid="text-no-results">
                    No products found for "{searchQuery}"
                  </div>
                ) : (
                  searchResults.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleResultClick(p.id)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-left border-b border-border/30 last:border-0"
                      data-testid={`search-result-${p.id}`}
                    >
                      <img
                        src={p.images[0] || ""}
                        alt={p.name}
                        className="w-12 h-12 rounded-lg object-cover bg-muted flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-sm font-bold text-primary">₹{p.sellingPrice}</span>
                          {discount(p) > 0 && (
                            <>
                              <span className="text-xs text-muted-foreground line-through">₹{p.mrpPrice}</span>
                              <span className="text-xs text-red-500 font-semibold">{discount(p)}% OFF</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
