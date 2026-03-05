import { useState, useEffect } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ProductCard } from "@/components/ProductCard";
import {
  ShoppingCart, Plus, Minus, Heart, Star, ChevronLeft, ChevronRight,
  ArrowLeft, Send, Zap
} from "lucide-react";
import { Link } from "wouter";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

type Review = {
  id: string;
  productId: string;
  rating: number;
  comment: string;
  customerName: string;
  createdAt: string;
};

function StarRating({ rating, onRate, size = "md" }: { rating: number; onRate?: (r: number) => void; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-7 h-7" : "w-5 h-5";
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onClick={() => onRate?.(i)}
          className={`${onRate ? "cursor-pointer hover:scale-110" : "cursor-default"} transition-transform`}
          data-testid={`star-${i}`}
        >
          <Star
            className={`${sizeClass} ${i <= rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ProductDetail({ productId }: { productId: string }) {
  const { products, cart, updateCartQuantity, wishlist, toggleWishlist, addRecentlyViewed, ratings, refreshRatings, recentlyViewed, categories, setCartOpen } = useStore();
  const { toast } = useToast();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const product = products.find(p => p.id === productId);
  const cartItem = cart.find(c => c.productId === productId);
  const quantity = cartItem?.quantity || 0;
  const isWishlisted = wishlist.includes(productId);

  useEffect(() => {
    if (productId) {
      addRecentlyViewed(productId);
      fetchReviews();
    }
  }, [productId]);

  useEffect(() => {
    if (product) {
      const categoryName = categories.find(c => c.id === product.categoryId)?.name || "";
      document.title = `${product.name}${categoryName ? ` - ${categoryName}` : ""} | Madina Islamic Store Nirmal`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", `Buy ${product.name} at ₹${product.sellingPrice}${categoryName ? ` in ${categoryName}` : ""} from Madina Islamic Store, Nirmal. ${product.description || "Quality Islamic products available."}`);
      }
      return () => {
        document.title = "Madina Islamic Store | Jubba, Tasbeeh, Qur'an, Attar in Nirmal";
        if (metaDesc) {
          metaDesc.setAttribute("content", "Madina Islamic Store in Nirmal offering Jubba, Prayer Caps, Tasbeeh, Qur'an, Islamic Books, Attar, Miswak, Dates and more. Trusted Islamic shop serving the Nirmal Muslim community.");
        }
      };
    }
  }, [product, categories]);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews/${productId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch {}
  };

  const submitReview = async () => {
    if (reviewRating === 0) {
      toast({ title: "Please select a rating", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating: reviewRating,
          comment: reviewComment,
          customerName: reviewName || "Anonymous",
        }),
      });
      if (res.ok) {
        toast({ title: "Review submitted!" });
        setReviewRating(0);
        setReviewComment("");
        setReviewName("");
        await fetchReviews();
        await refreshRatings();
      }
    } catch {
      toast({ title: "Failed to submit review", variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-xl text-muted-foreground">Product not found</p>
            <Link href="/">
              <Button className="mt-4" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Store
              </Button>
            </Link>
          </div>
        </div>
        <CartDrawer />
      </div>
    );
  }

  const mrp = product.mrpPrice || product.price;
  const selling = product.sellingPrice || product.price;
  const discount = mrp > selling ? mrp - selling : 0;
  const discountPercent = mrp > 0 && discount > 0 ? Math.round((discount / mrp) * 100) : 0;
  const images = product.images?.length ? product.images : ["https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"];
  const isOutOfStock = product.stock === 0;
  const ratingInfo = ratings[productId];
  const categoryName = categories.find(c => c.id === product.categoryId)?.name;

  const recentProducts = recentlyViewed
    .filter(id => id !== productId)
    .map(id => products.find(p => p.id === id))
    .filter(Boolean)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-5xl">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-5 text-muted-foreground hover:text-primary" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Store
          </Button>
        </Link>

        <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
          <div className="space-y-4">
            <div
              className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted group"
              onTouchStart={(e) => {
                (e.currentTarget as any)._touchX = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const startX = (e.currentTarget as any)._touchX;
                if (startX == null) return;
                const diff = startX - e.changedTouches[0].clientX;
                if (Math.abs(diff) > 40) {
                  if (diff > 0) {
                    setCurrentImageIndex(prev => (prev + 1) % images.length);
                  } else {
                    setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length);
                  }
                }
              }}
            >
              <div
                className="flex h-full will-change-transform"
                style={{
                  width: `${images.length * 100}%`,
                  transform: `translateX(-${(currentImageIndex * 100) / images.length}%)`,
                  transition: 'transform 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
              >
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="h-full flex-shrink-0"
                    style={{ width: `${100 / images.length}%` }}
                  >
                    <img
                      src={img}
                      alt={`${product.name} - Image ${idx + 1}`}
                      className="w-full h-full object-contain bg-white"
                      draggable={false}
                      data-testid={idx === 0 ? "img-product-detail" : `img-product-detail-${idx}`}
                    />
                  </div>
                ))}
              </div>

              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-lg shadow z-[2]" data-testid="badge-discount-detail">
                  {discountPercent}% OFF
                </span>
              )}

              {isOutOfStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[3]">
                  <span className="bg-red-600 text-white font-bold px-6 py-2 rounded-lg text-lg" data-testid="badge-out-of-stock">
                    Out of Stock
                  </span>
                </div>
              )}

              <button
                onClick={() => toggleWishlist(productId)}
                className="absolute top-3 right-3 z-[4] bg-white/90 p-2 rounded-full shadow-md hover:scale-110 transition-transform"
                data-testid="button-wishlist-detail"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex(prev => (prev - 1 + images.length) % images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity z-[2]"
                    data-testid="button-prev-image-detail"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex(prev => (prev + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity z-[2]"
                    data-testid="button-next-image-detail"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-[2]">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`rounded-full transition-all duration-300 ${
                          idx === currentImageIndex
                            ? 'bg-white w-5 h-2'
                            : 'bg-white/50 w-2 h-2'
                        }`}
                        data-testid={`dot-image-${idx}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${idx === currentImageIndex ? "border-primary" : "border-transparent"}`}
                    data-testid={`button-thumbnail-${idx}`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4 sm:space-y-5">
            {categoryName && (
              <span className="text-xs font-medium text-primary/70 uppercase tracking-wider" data-testid="text-category-name">{categoryName}</span>
            )}
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground leading-snug" data-testid="text-product-detail-name">{product.name}</h1>

            {ratingInfo && ratingInfo.count > 0 && (
              <div className="flex items-center gap-2 py-1" data-testid="product-rating-summary">
                <StarRating rating={Math.round(ratingInfo.avg)} size="sm" />
                <span className="text-sm font-medium text-foreground">{ratingInfo.avg}</span>
                <span className="text-sm text-muted-foreground">({ratingInfo.count} review{ratingInfo.count > 1 ? "s" : ""})</span>
              </div>
            )}

            <div className="space-y-1 bg-green-50/50 rounded-xl p-4 border border-primary/10">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-primary" data-testid="text-detail-selling-price">₹{selling}</span>
                {discount > 0 && (
                  <span className="text-lg text-muted-foreground line-through" data-testid="text-detail-mrp">₹{mrp}</span>
                )}
              </div>
              {discount > 0 && (
                <p className="text-green-600 text-sm font-semibold" data-testid="text-detail-savings">
                  You save ₹{discount} ({discountPercent}% OFF)
                </p>
              )}
            </div>

            {product.description && (
              <div className="pt-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">Description</h3>
                <p className="text-foreground/80 leading-relaxed text-sm sm:text-base" data-testid="text-product-description">{product.description}</p>
              </div>
            )}

            {product.stock !== undefined && product.stock >= 0 && (
              <div className="flex items-center gap-2 pt-1">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  isOutOfStock ? "bg-red-100 text-red-700" : product.stock <= 5 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                }`} data-testid="text-stock-status">
                  {isOutOfStock ? "Out of Stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In Stock"}
                </span>
              </div>
            )}

            <div className="pt-5 space-y-4 hidden md:block">
              {isOutOfStock ? (
                <Button disabled className="w-full py-6 text-lg" data-testid="button-out-of-stock">
                  Out of Stock
                </Button>
              ) : (
                <>
                  {quantity === 0 ? (
                    <Button
                      onClick={() => updateCartQuantity(product.id, 1)}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 text-lg rounded-xl shadow-sm"
                      data-testid="button-add-to-cart-detail"
                    >
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Add to Cart
                    </Button>
                  ) : (
                    <div className="flex items-center justify-between bg-primary/5 rounded-xl p-2 border border-primary/20">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => updateCartQuantity(product.id, -1)}
                        className="h-12 w-12 text-primary hover:bg-primary/10 rounded-lg"
                        data-testid="button-decrease-detail"
                      >
                        <Minus className="h-5 w-5" />
                      </Button>
                      <span className="font-bold text-xl w-16 text-center text-primary" data-testid="text-quantity-detail">{quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => updateCartQuantity(product.id, 1)}
                        className="h-12 w-12 text-primary hover:bg-primary/10 rounded-lg"
                        data-testid="button-increase-detail"
                      >
                        <Plus className="h-5 w-5" />
                      </Button>
                    </div>
                  )}
                  <Button
                    onClick={() => {
                      if (!cartItem) updateCartQuantity(product.id, 1);
                      setCartOpen(true);
                    }}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-6 text-lg rounded-xl shadow-sm"
                    data-testid="button-buy-now-detail"
                  >
                    <Zap className="w-5 h-5 mr-2" />
                    Buy Now
                  </Button>
                </>
              )}

              <Button
                variant="outline"
                onClick={() => toggleWishlist(productId)}
                className={`w-full py-5 rounded-xl ${isWishlisted ? "border-red-300 text-red-500" : ""}`}
                data-testid="button-toggle-wishlist-detail"
              >
                <Heart className={`w-5 h-5 mr-2 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-14 space-y-8 sm:space-y-10 mb-8 pb-20 md:pb-0">
          <div className="bg-card rounded-xl border p-5 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-foreground mb-6 sm:mb-8" data-testid="heading-reviews">Customer Reviews</h2>

            <div className="bg-muted/50 rounded-xl p-5 sm:p-6 mb-8">
              <h3 className="font-semibold mb-4 text-base">Write a Review</h3>
              <div className="space-y-5">
                <div>
                  <label className="text-sm text-muted-foreground block mb-2">Your Rating *</label>
                  <StarRating rating={reviewRating} onRate={setReviewRating} size="lg" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-2">Your Name</label>
                  <Input
                    placeholder="Your name (optional)"
                    value={reviewName}
                    onChange={e => setReviewName(e.target.value)}
                    className="max-w-sm"
                    data-testid="input-review-name"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground block mb-2">Your Review</label>
                  <textarea
                    placeholder="Write your review (optional)"
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    className="w-full min-h-[100px] rounded-xl border border-border bg-background px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                    data-testid="input-review-comment"
                  />
                </div>
                <Button
                  onClick={submitReview}
                  disabled={submitting || reviewRating === 0}
                  className="bg-primary py-5 px-6"
                  data-testid="button-submit-review"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {submitting ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </div>

            {reviews.length === 0 ? (
              <p className="text-center text-muted-foreground py-8" data-testid="text-no-reviews">No reviews yet. Be the first to review this product!</p>
            ) : (
              <div className="space-y-5">
                {reviews.map(review => (
                  <div key={review.id} className="border-b border-border/50 pb-5 last:border-0 last:pb-0" data-testid={`review-${review.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{review.customerName || "Anonymous"}</span>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-foreground/80 mt-1.5 leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {recentProducts.length > 0 && (
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-5" data-testid="heading-recently-viewed">Recently Viewed</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5">
                {recentProducts.map((p: any) => (
                  <ProductCard key={p.id} productId={p.id} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {!isOutOfStock && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t shadow-[0_-4px_12px_rgba(0,0,0,0.1)] p-3 flex gap-3 md:hidden" data-testid="sticky-bottom-bar">
          {quantity > 0 && (
            <div className="flex items-center bg-primary/5 rounded-lg border border-primary/20 px-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => updateCartQuantity(product.id, -1)}
                className="h-9 w-9 text-primary hover:bg-primary/10"
                data-testid="button-decrease-sticky"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="font-bold text-sm w-7 text-center text-primary">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => updateCartQuantity(product.id, 1)}
                className="h-9 w-9 text-primary hover:bg-primary/10"
                data-testid="button-increase-sticky"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
          <Button
            onClick={() => {
              if (quantity === 0) {
                updateCartQuantity(product.id, 1);
              } else {
                setCartOpen(true);
              }
            }}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-5 rounded-lg shadow-sm"
            data-testid="button-add-to-cart-sticky"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {quantity > 0 ? "Go to Cart" : "Add to Cart"}
          </Button>
          <Button
            onClick={() => {
              if (!cartItem) updateCartQuantity(product.id, 1);
              setCartOpen(true);
            }}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-5 rounded-lg shadow-sm"
            data-testid="button-buy-now-sticky"
          >
            <Zap className="w-4 h-4 mr-1" />
            Buy Now
          </Button>
        </div>
      )}

      <a
        href="https://api.whatsapp.com/send?phone=919897164885"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-20 md:bottom-8 right-5 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center animate-bounce-gentle"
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

      <CartDrawer />
    </div>
  );
}
