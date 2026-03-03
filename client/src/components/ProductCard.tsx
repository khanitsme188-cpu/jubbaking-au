import { useStore } from "@/store/StoreContext";
import { Button } from "@/components/ui/button";
import { Plus, Minus, ShoppingCart } from "lucide-react";

export function ProductCard({ productId }: { productId: string }) {
  const { products, cart, updateCartQuantity } = useStore();
  
  const product = products.find(p => p.id === productId);
  const cartItem = cart.find(c => c.productId === productId);
  const quantity = cartItem?.quantity || 0;

  if (!product) return null;

  return (
    <div className="bg-card rounded-xl overflow-hidden border border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="aspect-square w-full overflow-hidden bg-muted">
        <img 
          src={(product.images && product.images[0]) ? product.images[0] : "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>
      <div className="p-4 flex flex-col gap-3">
        <div>
          <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
          <p className="text-secondary font-bold text-lg">Rs {product.price}</p>
        </div>
        
        <div className="mt-auto pt-2">
          {quantity === 0 ? (
            <Button 
              onClick={() => updateCartQuantity(product.id, 1)}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 rounded-lg shadow-sm"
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
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="font-bold text-lg w-12 text-center text-primary">{quantity}</span>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => updateCartQuantity(product.id, 1)}
                className="h-10 w-10 text-primary hover:bg-primary/10 rounded-md"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
