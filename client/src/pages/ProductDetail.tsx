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
  ArrowLeft, Send, MessageCircle
} from "lucide-react";
import { Link } from "wouter";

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
  const { products, cart, updateCartQuantity, wishlist, toggleWishlist, addRecentlyViewed, ratings, refreshRatings, recentlyViewed, categories } = useStore();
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
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted group">
              <img
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-product-detail"
              />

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

            <div className="pt-5 space-y-4">
              {isOutOfStock ? (
                <Button disabled className="w-full py-6 text-lg" data-testid="button-out-of-stock">
                  Out of Stock
                </Button>
              ) : quantity === 0 ? (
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

        <div className="mt-10 sm:mt-14 space-y-8 sm:space-y-10 mb-8">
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

      <a
        href="https://api.whatsapp.com/send?phone=919897164885"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-8 right-5 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center"
        data-testid="link-whatsapp-float"
      >
        <MessageCircle className="w-8 h-8" />
      </a>

      <CartDrawer />
    </div>
  );
}
