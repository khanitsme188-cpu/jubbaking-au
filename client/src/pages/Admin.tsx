import { useState } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  const { categories, products, orders, addCategory, deleteCategory, addProduct, deleteProduct } = useStore();

  // Category State
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categorySearch, setCategorySearch] = useState("");

  // Product State
  const [newProductName, setNewProductName] = useState("");
  const [newProductPrice, setNewProductPrice] = useState("");
  const [newProductCategoryId, setNewProductCategoryId] = useState("");
  const [newProductImage, setNewProductImage] = useState("");
  const [productSearch, setProductSearch] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "adminirshad5285") {
      setIsAuthenticated(true);
      toast({ title: "Login Successful" });
    } else {
      toast({ title: "Invalid Password", variant: "destructive" });
    }
  };

  const handleAddCategory = () => {
    if (!newCategoryName) return;
    addCategory(newCategoryName);
    setNewCategoryName("");
    toast({ title: "Category added" });
  };

  const handleAddProduct = () => {
    if (!newProductName || !newProductPrice || !newProductCategoryId) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    addProduct({
      name: newProductName,
      price: Number(newProductPrice),
      categoryId: newProductCategoryId,
      image: newProductImage || "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"
    });
    setNewProductName("");
    setNewProductPrice("");
    setNewProductCategoryId("");
    setNewProductImage("");
    toast({ title: "Product added" });
  };

  const filteredCategories = categories.filter(c => c.name.toLowerCase().includes(categorySearch.toLowerCase()));
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()));

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="font-serif text-2xl text-primary text-center">Admin Login</CardTitle>
              <CardDescription className="text-center">Enter your password to access the dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="Enter admin password"
                  />
                </div>
                <Button type="submit" className="w-full">Login</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8">Admin Dashboard</h1>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 h-12">
            <TabsTrigger value="products" className="text-base font-medium">Manage Products</TabsTrigger>
            <TabsTrigger value="categories" className="text-base font-medium">Manage Categories</TabsTrigger>
            <TabsTrigger value="orders" className="text-base font-medium">Order History</TabsTrigger>
            <TabsTrigger value="settings" className="text-base font-medium">Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
                <CardDescription>Configure your UPI ID and QR code for customer payments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input 
                    id="upiId" 
                    value={paymentSettings.upiId} 
                    onChange={(e) => updatePaymentSettings({ ...paymentSettings, upiId: e.target.value })} 
                    placeholder="e.g. yourname@upi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qrCode">QR Code Image URL</Label>
                  <Input 
                    id="qrCode" 
                    value={paymentSettings.qrCode} 
                    onChange={(e) => updatePaymentSettings({ ...paymentSettings, qrCode: e.target.value })} 
                    placeholder="https://your-qr-image-url.png"
                  />
                </div>
                {paymentSettings.qrCode && (
                  <div className="pt-4 flex justify-center">
                    <img src={paymentSettings.qrCode} alt="QR Preview" className="w-48 h-48 object-contain border rounded-lg p-2 bg-white" />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>View all recent orders placed via WhatsApp</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No orders found.</p>
                  ) : (
                    orders.map((order) => (
                      <div key={order.orderID} className="p-4 border rounded-xl bg-white shadow-sm space-y-3">
                        <div className="flex justify-between items-start border-b pb-2">
                          <div>
                            <span className="text-xs font-bold text-primary block">{order.orderID}</span>
                            <span className="text-[10px] text-muted-foreground">{order.date}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold block text-primary">Rs {order.total}</span>
                            <span className="text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full uppercase font-bold">
                              {order.areaType}
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <p className="font-bold">Customer:</p>
                            <p className="text-muted-foreground">{order.customerName}</p>
                          </div>
                          <div>
                            <p className="font-bold">Mobile:</p>
                            <p className="text-muted-foreground">{order.mobile}</p>
                          </div>
                          <div className="col-span-2">
                            <p className="font-bold">Address:</p>
                            <p className="text-muted-foreground truncate">{order.address}</p>
                          </div>
                        </div>

                        <div className="bg-muted/30 p-2 rounded-lg space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[10px]">
                              <span>{item.name} x {item.quantity}</span>
                              <span>Rs {item.price * item.quantity}</span>
                            </div>
                          ))}
                          <div className="border-t pt-1 mt-1 flex justify-between font-bold text-[10px]">
                            <span>Delivery</span>
                            <span>{order.delivery === 0 ? 'Free' : `Rs ${order.delivery}`}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Input 
                    placeholder="Category Name" 
                    value={newCategoryName} 
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                  <Button onClick={handleAddCategory} className="bg-secondary text-primary hover:bg-secondary/80">Add Category</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Existing Categories</CardTitle>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search categories..." 
                    className="pl-10"
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {filteredCategories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <span className="font-medium">{category.name}</span>
                      <Button variant="ghost" size="icon" onClick={() => deleteCategory(category.id)} className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {filteredCategories.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No categories found.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Product</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input value={newProductName} onChange={(e) => setNewProductName(e.target.value)} placeholder="e.g. Premium Oudh" />
                  </div>
                  <div className="space-y-2">
                    <Label>Price (Rs) *</Label>
                    <Input type="number" value={newProductPrice} onChange={(e) => setNewProductPrice(e.target.value)} placeholder="e.g. 250" />
                  </div>
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select value={newProductCategoryId} onValueChange={setNewProductCategoryId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Image URL (Optional)</Label>
                    <Input value={newProductImage} onChange={(e) => setNewProductImage(e.target.value)} placeholder="https://..." />
                  </div>
                </div>
                <Button onClick={handleAddProduct} className="mt-6 w-full bg-secondary text-primary hover:bg-secondary/80">Add Product</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Existing Products</CardTitle>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search products..." 
                    className="pl-10"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {filteredProducts.map(product => (
                    <div key={product.id} className="flex items-center gap-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Rs {product.price} • {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteProduct(product.id)} className="text-destructive hover:bg-destructive/10 flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No products found.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}