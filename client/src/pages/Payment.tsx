import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CreditCard, Landmark, Wallet, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { cart, products, clearCart } = useStore();
  const [step, setStep] = useState<"selection" | "processing" | "success">("selection");
  const [method, setMethod] = useState("card");

  const subtotal = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  if (cart.length === 0 && step !== "success") {
    setLocation("/");
    return null;
  }

  const handlePayment = () => {
    setStep("processing");
    setTimeout(() => {
      setStep("success");
      clearCart();
    }, 2000);
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md text-center py-8">
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-green-100 p-4 rounded-full">
                  <CheckCircle2 className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-serif">Order Placed Successfully!</CardTitle>
              <CardDescription>
                JazakAllah Khair for your order. We have received your payment and are processing it.
              </CardDescription>
              <Button onClick={() => setLocation("/")} className="w-full mt-6">
                Return to Shop
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8 text-center">Checkout</h1>
        
        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Select Payment Method</CardTitle>
              <CardDescription>All transactions are secure and encrypted.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={method} onValueChange={setMethod} className="grid gap-4">
                <Label
                  htmlFor="card"
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="card" id="card" />
                    <CreditCard className="w-5 h-5 text-muted-foreground" />
                    <span>Credit / Debit Card</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-8 h-5 bg-gray-200 rounded text-[8px] flex items-center justify-center">VISA</div>
                    <div className="w-8 h-5 bg-gray-200 rounded text-[8px] flex items-center justify-center">MC</div>
                  </div>
                </Label>

                <Label
                  htmlFor="upi"
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="upi" id="upi" />
                    <Wallet className="w-5 h-5 text-muted-foreground" />
                    <span>UPI (Google Pay, PhonePe)</span>
                  </div>
                </Label>

                <Label
                  htmlFor="netbanking"
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="netbanking" id="netbanking" />
                    <Landmark className="w-5 h-5 text-muted-foreground" />
                    <span>Net Banking</span>
                  </div>
                </Label>

                <Label
                  htmlFor="cod"
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors [&:has([data-state=checked])]:border-primary"
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="cod" id="cod" />
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span>Cash on Delivery (Free)</span>
                  </div>
                </Label>
              </RadioGroup>

              {method === "card" && (
                <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input id="cardNumber" placeholder="0000 0000 0000 0000" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Expiry Date</Label>
                      <Input id="expiry" placeholder="MM/YY" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvv">CVV</Label>
                      <Input id="cvv" placeholder="123" />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col border-t p-6 bg-muted/20">
              <div className="w-full flex justify-between items-center mb-4">
                <span className="text-muted-foreground">Amount to pay</span>
                <span className="text-2xl font-bold text-primary">Rs {subtotal}</span>
              </div>
              <Button 
                onClick={handlePayment} 
                disabled={step === "processing"}
                className="w-full py-6 text-lg"
              >
                {step === "processing" ? "Processing..." : `Pay Rs ${subtotal}`}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
