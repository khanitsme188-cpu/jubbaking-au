import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Trash2, ArrowLeft, MessageCircle } from "lucide-react";
import { Link } from "wouter";

export default function Wishlist() {
  const { products, wishlist, toggleWishlist, updateCartQuantity, cart } = useStore();

  const wishlistProducts = wishlist
    .map(id => products.find(p => p.id === id))
    .filter(Boolean) as typeof products;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground hover:text-primary" data-testid="button-back-from-wishlist">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Store
          </Button>
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-6 h-6 text-red-500 fill-red-500" />
          <h1 className="text-2xl font-serif font-bold text-foreground" data-testid="heading-wishlist">
            My Wishlist
          </h1>
          <span className="text-sm text-muted-foreground">({wishlistProducts.length} item{wishlistProducts.length !== 1 ? "s" : ""})</span>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2" data-testid="text-empty-wishlist">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Browse products and tap the heart icon to save your favorites</p>
            <Link href="/">
              <Button className="bg-primary" data-testid="button-browse-products">
                Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {wishlistProducts.map(product => {
              const mrp = product.mrpPrice || product.price;
              const selling = product.sellingPrice || product.price;
              const discount = mrp > selling ? mrp - selling : 0;
              const discountPercent = mrp > 0 && discount > 0 ? Math.round((discount / mrp) * 100) : 0;
              const isOutOfStock = product.stock === 0;
              const isInCart = cart.some(c => c.productId === product.id);
              const image = product.images?.[0] || "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400";

              return (
                <div key={product.id} className="flex gap-4 p-4 bg-card rounded-xl border border-border/50 shadow-sm" data-testid={`wishlist-item-${product.id}`}>
                  <Link href={`/product/${product.id}`}>
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-muted flex-shrink-0 cursor-pointer">
                      <img src={image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${product.id}`}>
                      <h3 className="font-semibold text-base hover:text-primary cursor-pointer line-clamp-1" data-testid={`text-wishlist-name-${product.id}`}>
                        {product.name}
                      </h3>
                    </Link>

                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-primary font-bold text-lg" data-testid={`text-wishlist-price-${product.id}`}>₹{selling}</span>
                      {discount > 0 && (
                        <>
                          <span className="text-muted-foreground text-sm line-through">₹{mrp}</span>
                          <span className="text-green-600 text-xs font-semibold">{discountPercent}% OFF</span>
                        </>
                      )}
                    </div>

                    {isOutOfStock && (
                      <span className="text-xs font-bold text-red-600 mt-1 block">Out of Stock</span>
                    )}

                    <div className="flex gap-2 mt-3">
                      {!isOutOfStock && (
                        <Button
                          size="sm"
                          onClick={() => {
                            if (!isInCart) updateCartQuantity(product.id, 1);
                          }}
                          disabled={isInCart}
                          className="text-xs"
                          data-testid={`button-move-to-cart-${product.id}`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                          {isInCart ? "In Cart" : "Move to Cart"}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleWishlist(product.id)}
                        className="text-xs text-destructive hover:bg-destructive/10"
                        data-testid={`button-remove-wishlist-${product.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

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
