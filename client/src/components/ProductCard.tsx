import { useState, useRef } from "react";
import { useStore } from "@/store/StoreContext";
import { Button } from "@/components/ui/button";
import { Plus, Minus, ShoppingCart, ChevronLeft, ChevronRight, Heart, Star, Zap } from "lucide-react";
import { Link, useLocation } from "wouter";

export function ProductCard({ productId }: { productId: string }) {
  const { products, cart, updateCartQuantity, wishlist, toggleWishlist, ratings } = useStore();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [, navigate] = useLocation();
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const product = products.find(p => p.id === productId);
  const cartItem = cart.find(c => c.productId === productId);
  const quantity = cartItem?.quantity || 0;
  const isWishlisted = wishlist.includes(productId);
  const ratingInfo = ratings[productId];

  if (!product) return null;

  const mrp = product.mrpPrice || product.price;
  const selling = product.sellingPrice || product.price;
  const discount = mrp > selling ? mrp - selling : 0;
  const discountPercent = mrp > 0 && discount > 0 ? Math.round((discount / mrp) * 100) : 0;
  const isOutOfStock = product.stock === 0;

  const images = product.images?.length ? product.images : ["https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"];
  const hasMultipleImages = images.length > 1;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    toggleWishlist(productId);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!cartItem) {
      updateCartQuantity(product.id, 1);
    }
    navigate("/cart");
  };

  return (
    <div className="bg-card rounded-xl overflow-hidden border border-border/50 shadow-sm hover:shadow-md transition-all duration-300" data-testid={`card-product-${productId}`}>
      <Link href={`/product/${productId}`}>
        <div
          className="aspect-[3/4] w-full overflow-hidden bg-muted relative group cursor-pointer"
          onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
          onTouchMove={(e) => { touchEndX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (!hasMultipleImages) return;
            const diff = touchStartX.current - touchEndX.current;
            if (Math.abs(diff) > 40) {
              e.preventDefault();
              if (diff > 0) {
                setCurrentImageIndex((prev) => (prev + 1) % images.length);
              } else {
                setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
              }
            }
          }}
        >
          <img
            src={images[currentImageIndex]}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            data-testid={`img-product-${productId}`}
          />

          {discountPercent > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md shadow-sm z-[2]" data-testid={`badge-discount-${productId}`}>
              {discountPercent}% OFF
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-[3]">
              <span className="bg-red-600 text-white font-bold px-3 py-1 rounded-md text-xs sm:text-sm" data-testid={`badge-oos-${productId}`}>
                Out of Stock
              </span>
            </div>
          )}

          <button
            onClick={handleWishlist}
            className="absolute top-2 right-2 z-[4] bg-white/90 p-1.5 rounded-full shadow hover:scale-110 transition-transform"
            data-testid={`button-wishlist-${productId}`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
          </button>

          {hasMultipleImages && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-1 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1 opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity z-[2]"
                data-testid={`button-prev-image-${productId}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-1 opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity z-[2]"
                data-testid={`button-next-image-${productId}`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-[2]">
                {images.map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === currentImageIndex ? 'bg-white' : 'bg-white/40'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </Link>
      <div className="p-3 sm:p-4 flex flex-col gap-2.5">
        <div>
          <Link href={`/product/${productId}`}>
            <h3 className="font-semibold text-base sm:text-lg line-clamp-1 hover:text-primary cursor-pointer" data-testid={`text-product-name-${productId}`}>{product.name}</h3>
          </Link>

          {ratingInfo && ratingInfo.count > 0 && (
            <div className="flex items-center gap-1 mt-0.5" data-testid={`rating-${productId}`}>
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium">{ratingInfo.avg}</span>
              <span className="text-xs text-muted-foreground">({ratingInfo.count})</span>
            </div>
          )}

          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-primary font-bold text-lg sm:text-xl" data-testid={`text-product-price-${productId}`}>
              ₹{selling}
            </span>
            {discount > 0 && (
              <span className="text-muted-foreground text-sm line-through" data-testid={`text-product-mrp-${productId}`}>
                ₹{mrp}
              </span>
            )}
          </div>
          {discount > 0 && (
            <p className="text-green-600 text-xs sm:text-sm font-semibold mt-0.5" data-testid={`text-product-savings-${productId}`}>
              Save ₹{discount}
            </p>
          )}
        </div>

        <div className="mt-auto pt-1 space-y-2">
          {isOutOfStock ? (
            <Button disabled className="w-full py-6 rounded-lg" data-testid={`button-oos-${productId}`}>
              Out of Stock
            </Button>
          ) : (
            <>
              {quantity === 0 ? (
                <Button
                  onClick={() => updateCartQuantity(product.id, 1)}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 rounded-lg shadow-sm"
                  data-testid={`button-add-to-cart-${productId}`}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
              ) : (
                <div className="flex items-center justify-between bg-primary/5 rounded-lg p-1 border border-primary/20">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateCartQuantity(product.id, -1)}
                    className="h-10 w-10 text-primary hover:bg-primary/10 rounded-md"
                    data-testid={`button-decrease-${productId}`}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="font-bold text-lg w-12 text-center text-primary" data-testid={`text-quantity-${productId}`}>{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateCartQuantity(product.id, 1)}
                    className="h-10 w-10 text-primary hover:bg-primary/10 rounded-md"
                    data-testid={`button-increase-${productId}`}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <Button
                onClick={handleBuyNow}
                variant="outline"
                className="w-full border-orange-400 text-orange-600 hover:bg-orange-50 font-semibold py-5 rounded-lg"
                data-testid={`button-buy-now-${productId}`}
              >
                <Zap className="w-4 h-4 mr-1" />
                Buy Now
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
