import { useStore } from "@/store/StoreContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus, Trash2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function CartDrawer() {
  const { cart, products, updateCartQuantity, cartOpen, setCartOpen, clearCart, saveOrder } = useStore();
  
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [masjid, setMasjid] = useState("");
  const [mobile, setMobile] = useState("");
  const [areaType, setAreaType] = useState<"town" | "village">("town");
  const [couponCode, setCouponCode] = useState("");

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product !== undefined);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product!.price * item.quantity), 0);
  
  // Delivery Logic
  let deliveryFee = 0;
  if (subtotal > 0) {
    if (areaType === "town") {
      deliveryFee = subtotal >= 200 ? 0 : 30;
    } else {
      deliveryFee = subtotal >= 500 ? 0 : 50;
    }
  }

  // Coupon Logic
  const isCouponApplied = couponCode.toUpperCase() === "RAMADAN10" && subtotal >= 300;
  const discount = isCouponApplied ? subtotal * 0.1 : 0;
  
  const total = subtotal + deliveryFee - discount;

  const handlePlaceOrder = () => {
    if (!name || !address || !mobile) {
      alert("Please fill in Name, Address, and Mobile number");
      return;
    }
    setCartOpen(false);
    // Navigate to a mock payment page or show a dialog
    window.location.href = "/checkout/payment";
  };

  const handleWhatsAppOrder = () => {
    if (!name || !address || !mobile) {
      alert("Please fill in Name, Address, and Mobile number");
      return;
    }

    const orderID = saveOrder({
      customerName: name,
      address,
      nearbyMasjid: masjid,
      mobile,
      areaType,
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        name: item.product!.name,
        price: item.product!.price
      })),
      subtotal,
      delivery: deliveryFee,
      discount,
      total
    });

    let message = `*Order ID: ${orderID}*\n\nAssalamualaikum Warahmatullahi Wabarakatuhu\n\nI would like to place the following order:\nMain apna order place karna chahta hoon:\n\n`;
    
    cartItems.forEach(item => {
      message += `• ${item.product!.name} x ${item.quantity} (Rs ${item.product!.price * item.quantity})\n`;
    });

    message += `\n*Customer Details*\n`;
    message += `Name: ${name}\n`;
    message += `Address: ${address}\n`;
    if (masjid) message += `Nearby Masjid: ${masjid}\n`;
    message += `Mobile: ${mobile}\n`;
    message += `Area: ${areaType === "town" ? "Normal Town" : "Village"}\n\n`;

    message += `*Order Summary*\n`;
    message += `Subtotal: Rs ${subtotal}\n`;
    message += `Delivery: ${deliveryFee === 0 ? 'Free' : `Rs ${deliveryFee}`}\n`;
    if (discount > 0) message += `Discount (RAMADAN10): -Rs ${discount}\n`;
    message += `*Total: Rs ${total}*\n`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=919897164885&text=${encodedMessage}`, '_blank');
    
    // Clear state
    setName("");
    setAddress("");
    setMasjid("");
    setMobile("");
    setCouponCode("");
    clearCart();
    setCartOpen(false);
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-gray-50 border-l-0 sm:border-l sm:border-border">
        <SheetHeader className="p-4 sm:p-6 bg-primary text-primary-foreground">
          <SheetTitle className="text-secondary font-serif text-2xl">Your Cart</SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6">
          <div className="py-6 space-y-6">
            {cartItems.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
                <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
                <p>Your cart is empty.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4 bg-white p-3 rounded-lg border shadow-sm">
                    <img src={item.product!.image} alt={item.product!.name} className="w-16 h-16 rounded-md object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.product!.name}</h4>
                      <p className="text-sm font-bold text-primary">Rs {item.product!.price * item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-muted rounded-md p-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-primary hover:bg-white" onClick={() => updateCartQuantity(item.productId, -1)}>
                        {item.quantity === 1 ? <Trash2 className="h-3 w-3 text-destructive" /> : <Minus className="h-3 w-3" />}
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-primary hover:bg-white" onClick={() => updateCartQuantity(item.productId, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3 mt-6">
                  <h3 className="font-semibold text-lg text-primary border-b pb-2">Customer Details</h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-xs font-semibold">Full Name *</Label>
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="mobile" className="text-xs font-semibold">Mobile Number *</Label>
                      <Input id="mobile" type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="e.g. 9876543210" className="bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="address" className="text-xs font-semibold">Full Address *</Label>
                      <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/Flat No, Street, Landmark" className="bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="masjid" className="text-xs font-semibold">Nearby Masjid</Label>
                      <Input id="masjid" value={masjid} onChange={(e) => setMasjid(e.target.value)} placeholder="Nearest Masjid name" className="bg-muted/50" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="areaType" className="text-xs font-semibold">Area Type *</Label>
                      <Select value={areaType} onValueChange={(val: any) => setAreaType(val)}>
                        <SelectTrigger className="bg-muted/50">
                          <SelectValue placeholder="Select Area Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="town">Normal Town</SelectItem>
                          <SelectItem value="village">Village</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">Rs {subtotal}</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground flex flex-col">
                      Delivery
                      <span className="text-[10px] text-primary/70">
                        {areaType === 'town' ? 'Free above Rs 200' : 'Free above Rs 500'}
                      </span>
                    </span>
                    <span className="font-medium">{deliveryFee === 0 ? <span className="text-green-600 font-bold">Free</span> : `Rs ${deliveryFee}`}</span>
                  </div>

                  {subtotal >= 300 && (
                    <div className="flex gap-2 pt-2">
                      <Input 
                        placeholder="Coupon Code" 
                        value={couponCode} 
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="h-8 text-xs uppercase"
                      />
                      <Button size="sm" variant="secondary" className="h-8 text-xs px-3 bg-secondary text-primary hover:bg-secondary/80">Apply</Button>
                    </div>
                  )}

                  {discount > 0 && (
                    <div className="flex justify-between items-center text-sm text-green-600">
                      <span>Discount (10%)</span>
                      <span>- Rs {discount}</span>
                    </div>
                  )}

                  <Separator className="my-2" />
                  
                  <div className="flex justify-between items-center text-lg font-bold text-primary">
                    <span>Total Amount</span>
                    <span>Rs {total}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {cartItems.length > 0 && (
          <div className="p-4 sm:p-6 bg-white border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] space-y-3">
            <Button 
              onClick={handlePlaceOrder}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg font-semibold rounded-xl shadow-md transition-transform active:scale-[0.98]"
            >
              Proceed to Payment
            </Button>
            <Button 
              onClick={handleWhatsAppOrder}
              variant="outline"
              className="w-full border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10 py-4 text-sm font-semibold rounded-xl transition-transform active:scale-[0.98]"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Order via WhatsApp
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

// Dummy icon for empty cart
function ShoppingCart(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}