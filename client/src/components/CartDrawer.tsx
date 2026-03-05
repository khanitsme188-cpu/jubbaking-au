import { useStore } from "@/store/StoreContext";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus, Trash2, MessageCircle, Smartphone, MapPin, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

function generateUpiDeepLink(upiId: string, storeName: string, amount: number, orderID: string): string {
  const params = new URLSearchParams({
    pa: upiId,
    pn: storeName,
    am: amount.toFixed(2),
    tn: `Order ${orderID}`,
    cu: "INR",
  });
  return `upi://pay?${params.toString()}`;
}

function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

export function CartDrawer() {
  const { cart, products, updateCartQuantity, cartOpen, setCartOpen, clearCart, saveOrder, paymentSettings } = useStore();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [masjid, setMasjid] = useState("");
  const [mobile, setMobile] = useState("");
  const [areaType, setAreaType] = useState<"town" | "village">("town");
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi">("cod");
  const [locationLink, setLocationLink] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(false);

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product !== undefined);

  const subtotal = cartItems.reduce((sum, item) => sum + ((item.product!.sellingPrice || item.product!.price) * item.quantity), 0);

  let deliveryFee = 0;
  if (subtotal > 0) {
    if (areaType === "town") {
      deliveryFee = subtotal >= 200 ? 0 : 30;
    } else {
      deliveryFee = subtotal >= 500 ? 0 : 50;
    }
  }

  const isCouponValid = couponApplied && couponCode.toUpperCase() === "RAMADAN10" && subtotal >= 300;
  const discount = isCouponValid ? subtotal * 0.1 : 0;

  const total = subtotal + deliveryFee - discount;

  const minOrderValue = areaType === "town" ? 100 : 200;
  const isBelowMinOrder = subtotal > 0 && subtotal < minOrderValue;

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert("Your browser does not support location sharing.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const link = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setLocationLink(link);
        setLocationCaptured(true);
        setLocationLoading(false);
      },
      (error) => {
        setLocationLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          alert("Location permission denied. Please allow location access in your browser settings.");
        } else {
          alert("Could not get your location. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const buildOrderData = () => ({
    customerName: name,
    address,
    nearbyMasjid: masjid,
    mobile,
    areaType,
    items: cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      name: item.product!.name,
      price: item.product!.sellingPrice || item.product!.price
    })),
    subtotal,
    delivery: deliveryFee,
    discount,
    total,
    paymentMethod: paymentMethod === "cod" ? "Cash on Delivery" : "UPI Payment",
    paymentStatus: paymentMethod === "cod" ? "Cash on Delivery" : "Pending Payment",
  });

  const buildWhatsAppMessage = (orderID: string) => {
    let message = `*Order ID: ${orderID}*\n\nAssalamualaikum Warahmatullahi Wabarakatuhu\n\nI would like to place the following order:\nMain apna order place karna chahta hoon:\n\n`;

    cartItems.forEach(item => {
      const itemPrice = item.product!.sellingPrice || item.product!.price;
      message += `• ${item.product!.name} x ${item.quantity} (₹${itemPrice * item.quantity})\n`;
    });

    message += `\n*Customer Details*\n`;
    message += `Name: ${name}\n`;
    message += `Address: ${address}\n`;
    if (masjid) message += `Nearby Masjid: ${masjid}\n`;
    message += `Mobile: ${mobile}\n`;
    message += `Area: ${areaType === "town" ? "Normal Town" : "Village"}\n`;
    message += `Payment Method: ${paymentMethod === "cod" ? "Cash on Delivery" : "UPI Payment"}\n`;
    if (locationLink) {
      message += `\n📍 *Delivery Location:*\n${locationLink}\n`;
    }
    message += `\n*Order Summary*\n`;
    message += `Subtotal: Rs ${subtotal}\n`;
    message += `Delivery: ${deliveryFee === 0 ? 'Free' : `Rs ${deliveryFee}`}\n`;
    if (discount > 0) message += `Discount (RAMADAN10): -Rs ${discount}\n`;
    message += `*Total: Rs ${total}*\n`;

    return message;
  };

  const resetForm = () => {
    setName("");
    setAddress("");
    setMasjid("");
    setMobile("");
    setCouponCode("");
    setCouponApplied(false);
    setLocationLink("");
    setLocationCaptured(false);
    clearCart();
    setCartOpen(false);
  };

  const handleUpiPayNow = async () => {
    if (isBelowMinOrder) {
      alert(`Minimum order value is ₹${minOrderValue} for ${areaType === "town" ? "Town" : "Village"} delivery.`);
      return;
    }
    if (!name || !address || !mobile) {
      alert("Please fill in Name, Address, and Mobile number");
      return;
    }

    let orderID: string;
    try {
      orderID = await saveOrder(buildOrderData());
    } catch {
      alert("Failed to place order. Please try again.");
      return;
    }
    const upiLink = generateUpiDeepLink(paymentSettings.upiId, paymentSettings.storeName || "Madina Islamic Store", total, orderID);

    if (isMobileDevice()) {
      window.location.href = upiLink;
    } else {
      window.open(upiLink, '_blank');
    }

    const whatsAppMsg = buildWhatsAppMessage(orderID);
    const encodedMessage = encodeURIComponent(whatsAppMsg + `\n_Payment initiated via UPI. Please confirm once received._`);

    setTimeout(() => {
      window.open(`https://api.whatsapp.com/send?phone=919897164885&text=${encodedMessage}`, '_blank');
    }, 1500);

    resetForm();
  };

  const handleWhatsAppOrder = async () => {
    if (isBelowMinOrder) {
      alert(`Minimum order value is ₹${minOrderValue} for ${areaType === "town" ? "Town" : "Village"} delivery.`);
      return;
    }
    if (!name || !address || !mobile) {
      alert("Please fill in Name, Address, and Mobile number");
      return;
    }

    let orderID: string;
    try {
      orderID = await saveOrder(buildOrderData());
    } catch {
      alert("Failed to place order. Please try again.");
      return;
    }
    const message = buildWhatsAppMessage(orderID);
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=919897164885&text=${encodedMessage}`, '_blank');

    resetForm();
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
                    <img src={item.product!.images?.[0] || "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"} alt={item.product!.name} className="w-16 h-16 rounded-md object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.product!.name}</h4>
                      <p className="text-sm font-bold text-primary">₹{(item.product!.sellingPrice || item.product!.price) * item.quantity}</p>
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
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="bg-muted/50" data-testid="input-checkout-name" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="mobile" className="text-xs font-semibold">Mobile Number *</Label>
                      <Input id="mobile" type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="e.g. 9876543210" className="bg-muted/50" data-testid="input-checkout-mobile" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="address" className="text-xs font-semibold">Full Address *</Label>
                      <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/Flat No, Street, Landmark" className="bg-muted/50" data-testid="input-checkout-address" />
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

                    <div className="pt-2">
                      {locationCaptured ? (
                        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3" data-testid="location-captured">
                          <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-green-700">Location captured!</p>
                            <a href={locationLink} target="_blank" rel="noreferrer" className="text-[10px] text-green-600 underline truncate block">
                              View on Google Maps
                            </a>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-green-700 h-7 px-2"
                            onClick={handleShareLocation}
                            data-testid="button-update-location"
                          >
                            Update
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          className="w-full border-primary/30 text-primary hover:bg-primary/5 py-5 rounded-lg"
                          onClick={handleShareLocation}
                          disabled={locationLoading}
                          data-testid="button-share-location"
                        >
                          {locationLoading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <MapPin className="w-4 h-4 mr-2" />
                          )}
                          {locationLoading ? "Getting Location..." : "Share My Location for Delivery"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
                  <h3 className="font-semibold text-lg text-primary border-b pb-2">Payment Method</h3>
                  <RadioGroup value={paymentMethod} onValueChange={(val: any) => setPaymentMethod(val)} className="grid gap-3">
                    <Label
                      htmlFor="cod"
                      className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="cod" id="cod" />
                        <span className="text-sm font-medium">Cash on Delivery</span>
                      </div>
                    </Label>

                    <Label
                      htmlFor="upi"
                      className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="upi" id="upi" />
                        <div>
                          <span className="text-sm font-medium block">UPI / PhonePe / GPay</span>
                          <span className="text-[10px] text-muted-foreground">Pay directly via your UPI app</span>
                        </div>
                      </div>
                    </Label>
                  </RadioGroup>

                  {paymentMethod === "upi" && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg space-y-3 animate-in fade-in slide-in-from-top-2 text-center">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground uppercase">UPI ID</p>
                        <p className="text-sm font-bold text-primary">{paymentSettings.upiId}</p>
                      </div>
                      {paymentSettings.qrCode && (
                        <div className="flex justify-center">
                          <img src={paymentSettings.qrCode} alt="UPI QR Code" className="w-44 h-44 object-contain rounded-lg shadow-sm border bg-white p-2" />
                        </div>
                      )}
                      <p className="text-[10px] text-muted-foreground px-2">
                        {paymentSettings.qrCode
                          ? 'Scan QR or tap "Pay Now via UPI" below to open your payment app directly.'
                          : 'Tap "Pay Now via UPI" below to open your payment app directly.'}
                      </p>
                    </div>
                  )}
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

                  <div className="flex gap-2 pt-2">
                    <Input
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value); setCouponApplied(false); }}
                      className="h-8 text-xs uppercase"
                      data-testid="input-coupon"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-8 text-xs px-3 bg-secondary text-primary hover:bg-secondary/80"
                      data-testid="button-apply-coupon"
                      onClick={() => {
                        if (couponCode.toUpperCase() === "RAMADAN10" && subtotal >= 300) {
                          setCouponApplied(true);
                        } else {
                          setCouponApplied(false);
                          alert(subtotal < 300 ? "Minimum order of Rs 300 required for this coupon." : "Invalid coupon code.");
                        }
                      }}
                    >Apply</Button>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between items-center text-sm text-green-600">
                      <span>Discount (10%)</span>
                      <span>- Rs {discount}</span>
                    </div>
                  )}

                  <Separator className="my-2" />

                  <div className="flex justify-between items-center text-lg font-bold text-primary">
                    <span>Total Amount</span>
                    <span>₹{total}</span>
                  </div>

                  {isBelowMinOrder && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-2 text-center">
                      <p className="text-red-600 text-xs font-semibold">
                        Minimum order value is ₹{minOrderValue} for {areaType === "town" ? "Town" : "Village"} delivery.
                      </p>
                      <p className="text-red-400 text-[10px] mt-0.5">
                        Add ₹{minOrderValue - subtotal} more to place your order.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {cartItems.length > 0 && (
          <div className="p-4 sm:p-6 bg-white border-t shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] space-y-3">
            {paymentMethod === "upi" ? (
              <Button
                onClick={handleUpiPayNow}
                disabled={isBelowMinOrder}
                className="w-full bg-[#5F2EEA] hover:bg-[#5F2EEA]/90 text-white py-6 text-lg font-semibold rounded-xl shadow-md transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-pay-upi"
              >
                <Smartphone className="w-5 h-5 mr-2" />
                Pay Now via UPI - ₹{total}
              </Button>
            ) : (
              <Button
                onClick={handleWhatsAppOrder}
                disabled={isBelowMinOrder}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg font-semibold rounded-xl shadow-md transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-place-order-cod"
              >
                Place Order (COD) - ₹{total}
              </Button>
            )}
            <Button
              onClick={handleWhatsAppOrder}
              disabled={isBelowMinOrder}
              variant="outline"
              className="w-full border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10 py-4 text-sm font-semibold rounded-xl transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-whatsapp-order"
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
