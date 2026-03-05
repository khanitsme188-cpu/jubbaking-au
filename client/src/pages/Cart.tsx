import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, MessageCircle, Smartphone, MapPin, Check, Loader2, ShoppingCart, ArrowLeft, Tag } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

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

export default function CartPage() {
  const { cart, products, updateCartQuantity, clearCart, saveOrder, paymentSettings } = useStore();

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
  const [orderPlaced, setOrderPlaced] = useState(false);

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
    setOrderPlaced(true);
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

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-16 max-w-lg text-center">
          <div className="bg-white rounded-2xl border shadow-sm p-8 space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-primary" data-testid="text-order-success">Order Placed Successfully!</h2>
            <p className="text-muted-foreground">JazakAllahu Khairan for your order. You will receive a confirmation on WhatsApp shortly.</p>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground mt-4" data-testid="button-continue-shopping">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10" data-testid="button-back-from-cart">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-primary" data-testid="heading-cart">
            Your Cart
          </h1>
          <span className="text-muted-foreground text-sm">({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})</span>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl border shadow-sm p-12 text-center">
            <ShoppingCart className="w-20 h-20 mx-auto mb-4 text-muted-foreground/20" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2" data-testid="text-empty-cart">Your cart is empty</h2>
            <p className="text-sm text-muted-foreground mb-6">Browse our products and add items to your cart</p>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" data-testid="button-browse-products">
                Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-primary/5">
                  <h2 className="font-semibold text-primary flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    Cart Items
                  </h2>
                </div>
                <div className="divide-y">
                  {cartItems.map((item) => {
                    const itemPrice = item.product!.sellingPrice || item.product!.price;
                    const mrp = item.product!.mrpPrice;
                    const hasDiscount = mrp > itemPrice;
                    return (
                      <div key={item.productId} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors" data-testid={`cart-item-${item.productId}`}>
                        <Link href={`/product/${item.productId}`}>
                          <img
                            src={item.product!.images?.[0] || "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"}
                            alt={item.product!.name}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover cursor-pointer hover:opacity-80 transition-opacity"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link href={`/product/${item.productId}`}>
                            <h3 className="font-medium text-sm sm:text-base truncate hover:text-primary cursor-pointer" data-testid={`text-cart-item-name-${item.productId}`}>{item.product!.name}</h3>
                          </Link>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-base font-bold text-primary">₹{itemPrice}</span>
                            {hasDiscount && (
                              <>
                                <span className="text-xs text-muted-foreground line-through">₹{mrp}</span>
                                <span className="text-xs text-red-500 font-semibold">{Math.round(((mrp - itemPrice) / mrp) * 100)}% OFF</span>
                              </>
                            )}
                          </div>
                          <p className="text-sm font-bold text-primary mt-1">Total: ₹{itemPrice * item.quantity}</p>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <div className="flex items-center gap-1 bg-primary/5 rounded-lg border border-primary/20 p-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-primary hover:bg-primary/10"
                              onClick={() => updateCartQuantity(item.productId, -1)}
                              data-testid={`button-decrease-cart-${item.productId}`}
                            >
                              {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5 text-destructive" /> : <Minus className="h-3.5 w-3.5" />}
                            </Button>
                            <span className="w-8 text-center text-sm font-bold text-primary" data-testid={`text-qty-cart-${item.productId}`}>{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-primary hover:bg-primary/10"
                              onClick={() => updateCartQuantity(item.productId, 1)}
                              data-testid={`button-increase-cart-${item.productId}`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border shadow-sm p-5 space-y-4">
                <h2 className="font-semibold text-primary text-lg border-b pb-3">Customer Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="cart-name" className="text-xs font-semibold">Full Name *</Label>
                    <Input id="cart-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="bg-muted/50" data-testid="input-cart-name" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cart-mobile" className="text-xs font-semibold">Mobile Number *</Label>
                    <Input id="cart-mobile" type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="e.g. 9876543210" className="bg-muted/50" data-testid="input-cart-mobile" />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="cart-address" className="text-xs font-semibold">Full Address *</Label>
                    <Input id="cart-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House/Flat No, Street, Landmark" className="bg-muted/50" data-testid="input-cart-address" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cart-masjid" className="text-xs font-semibold">Nearby Masjid</Label>
                    <Input id="cart-masjid" value={masjid} onChange={(e) => setMasjid(e.target.value)} placeholder="Nearest Masjid name" className="bg-muted/50" data-testid="input-cart-masjid" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="cart-area" className="text-xs font-semibold">Area Type *</Label>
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

                <div className="pt-2">
                  {locationCaptured ? (
                    <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3" data-testid="cart-location-captured">
                      <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-green-700">Location captured!</p>
                        <a href={locationLink} target="_blank" rel="noreferrer" className="text-[10px] text-green-600 underline truncate block">
                          View on Google Maps
                        </a>
                      </div>
                      <Button size="sm" variant="ghost" className="text-xs text-green-700 h-7 px-2" onClick={handleShareLocation} data-testid="button-update-cart-location">
                        Update
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full border-primary/30 text-primary hover:bg-primary/5 py-5 rounded-lg"
                      onClick={handleShareLocation}
                      disabled={locationLoading}
                      data-testid="button-share-cart-location"
                    >
                      {locationLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MapPin className="w-4 h-4 mr-2" />}
                      {locationLoading ? "Getting Location..." : "Share My Location for Delivery"}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl border shadow-sm p-5 space-y-4 lg:sticky lg:top-36">
                <h2 className="font-semibold text-primary text-lg border-b pb-3">Payment Method</h2>
                <RadioGroup value={paymentMethod} onValueChange={(val: any) => setPaymentMethod(val)} className="grid gap-3">
                  <Label
                    htmlFor="cart-cod"
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="cod" id="cart-cod" />
                      <span className="text-sm font-medium">Cash on Delivery</span>
                    </div>
                  </Label>
                  <Label
                    htmlFor="cart-upi"
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="upi" id="cart-upi" />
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

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground flex flex-col">
                      Delivery
                      <span className="text-[10px] text-primary/70">
                        {areaType === 'town' ? 'Free above ₹200' : 'Free above ₹500'}
                      </span>
                    </span>
                    <span className="font-medium">{deliveryFee === 0 ? <span className="text-green-600 font-bold">Free</span> : `₹${deliveryFee}`}</span>
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <Input
                        placeholder="Coupon Code"
                        value={couponCode}
                        onChange={(e) => { setCouponCode(e.target.value); setCouponApplied(false); }}
                        className="h-9 text-xs uppercase pl-9"
                        data-testid="input-cart-coupon"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-9 text-xs px-4 bg-secondary text-primary hover:bg-secondary/80"
                      data-testid="button-apply-cart-coupon"
                      onClick={() => {
                        if (couponCode.toUpperCase() === "RAMADAN10" && subtotal >= 300) {
                          setCouponApplied(true);
                        } else {
                          setCouponApplied(false);
                          alert(subtotal < 300 ? "Minimum order of ₹300 required for this coupon." : "Invalid coupon code.");
                        }
                      }}
                    >Apply</Button>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between items-center text-sm text-green-600">
                      <span>Discount (10%)</span>
                      <span>- ₹{discount}</span>
                    </div>
                  )}

                  <Separator />

                  <div className="flex justify-between items-center text-xl font-bold text-primary">
                    <span>Total</span>
                    <span>₹{total}</span>
                  </div>

                  {isBelowMinOrder && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                      <p className="text-red-600 text-xs font-semibold">
                        Minimum order value is ₹{minOrderValue} for {areaType === "town" ? "Town" : "Village"} delivery.
                      </p>
                      <p className="text-red-400 text-[10px] mt-0.5">
                        Add ₹{minOrderValue - subtotal} more to place your order.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-2">
                  {paymentMethod === "upi" ? (
                    <Button
                      onClick={handleUpiPayNow}
                      disabled={isBelowMinOrder}
                      className="w-full bg-[#5F2EEA] hover:bg-[#5F2EEA]/90 text-white py-6 text-base font-semibold rounded-xl shadow-md transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                      data-testid="button-cart-pay-upi"
                    >
                      <Smartphone className="w-5 h-5 mr-2" />
                      Pay Now via UPI - ₹{total}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleWhatsAppOrder}
                      disabled={isBelowMinOrder}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-base font-semibold rounded-xl shadow-md transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                      data-testid="button-cart-place-order"
                    >
                      Place Order (COD) - ₹{total}
                    </Button>
                  )}
                  <Button
                    onClick={handleWhatsAppOrder}
                    disabled={isBelowMinOrder}
                    variant="outline"
                    className="w-full border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10 py-5 text-sm font-semibold rounded-xl transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-cart-whatsapp-order"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Order via WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
