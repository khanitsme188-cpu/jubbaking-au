import { useStore } from "@/store/StoreContext";
import { Link } from "wouter";
import { ShoppingCart, ShieldCheck, Heart } from "lucide-react";
import { Button } from "./ui/button";

export function Header() {
  const { cart, setCartOpen, logo, wishlist } = useStore();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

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
    </header>
  );
}
