import { useState, useRef, useEffect } from "react";
import { useStore } from "@/store/StoreContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Search, Upload, Image, Loader2, X, Eye, EyeOff, ChevronDown, ChevronUp, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useImageUpload } from "@/hooks/use-image-upload";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  const {
    categories,
    products,
    addCategory,
    deleteCategory,
    addProduct,
    deleteProduct,
    paymentSettings,
    updatePaymentSettings,
    orders = [],
    banners = [],
    addBanner,
    deleteBanner,
    toggleBanner,
    updateBannerOrder,
    logo,
    updateLogo,
    updateOrderStatus,
    deleteOrder,
    refreshOrders,
    updateProduct
  } = useStore();

  const { uploadImage, uploadMultipleImages, isUploading, progress } = useImageUpload();

  const [newCategoryName, setNewCategoryName] = useState("");
  const [categorySearch, setCategorySearch] = useState("");

  const [newProductName, setNewProductName] = useState("");
  const [newProductDescription, setNewProductDescription] = useState("");
  const [newProductMrp, setNewProductMrp] = useState("");
  const [newProductSellingPrice, setNewProductSellingPrice] = useState("");
  const [newProductCategoryId, setNewProductCategoryId] = useState("");
  const [newProductStock, setNewProductStock] = useState("");
  const [productImagePreviews, setProductImagePreviews] = useState<{ file: File; preview: string }[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProductName, setEditProductName] = useState("");
  const [editProductDescription, setEditProductDescription] = useState("");
  const [editProductMrp, setEditProductMrp] = useState("");
  const [editProductSellingPrice, setEditProductSellingPrice] = useState("");
  const [editProductCategoryId, setEditProductCategoryId] = useState("");
  const [editProductStock, setEditProductStock] = useState("");
  const [editProductImages, setEditProductImages] = useState<string[]>([]);
  const [editProductNewImages, setEditProductNewImages] = useState<{ file: File; preview: string }[]>([]);
  const [editSaving, setEditSaving] = useState(false);
  const editImageFileRef = useRef<HTMLInputElement>(null);

  const [bannerUploading, setBannerUploading] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<string | null>(null);

  const productFileRef = useRef<HTMLInputElement>(null);
  const bannerFileRef = useRef<HTMLInputElement>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);
  const qrFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAuthenticated) {
      refreshOrders();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "adminirshad5285") {
      setIsAuthenticated(true);
      toast({ title: "Login Successful" });
    } else {
      toast({ title: "Invalid Password", variant: "destructive" });
    }
  };

  const handleProductImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPreviews = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setProductImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeProductImagePreview = (index: number) => {
    setProductImagePreviews(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleAddProduct = async () => {
    if (!newProductName || !newProductSellingPrice || !newProductCategoryId) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    let imageUrls: string[] = [];

    if (productImagePreviews.length > 0) {
      const files = productImagePreviews.map(p => p.file);
      const results = await uploadMultipleImages(files, "/api/upload/product-images");
      imageUrls = results.map(r => r.objectPath);
    }

    if (imageUrls.length === 0) {
      imageUrls = ["https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"];
    }

    const mrp = Number(newProductMrp) || Number(newProductSellingPrice);
    const selling = Number(newProductSellingPrice);

    const stockVal = newProductStock === "" ? -1 : parseInt(newProductStock);

    await addProduct({
      name: newProductName,
      description: newProductDescription,
      price: selling,
      mrpPrice: mrp,
      sellingPrice: selling,
      categoryId: newProductCategoryId,
      images: imageUrls,
      stock: stockVal,
    });

    setNewProductName("");
    setNewProductDescription("");
    setNewProductMrp("");
    setNewProductSellingPrice("");
    setNewProductCategoryId("");
    setNewProductStock("");
    setProductImagePreviews([]);
    if (productFileRef.current) productFileRef.current.value = "";
    toast({ title: "Product added successfully" });
  };

  const startEditProduct = (product: any) => {
    setEditingProductId(product.id);
    setEditProductName(product.name || "");
    setEditProductDescription(product.description || "");
    setEditProductMrp(String(product.mrpPrice || ""));
    setEditProductSellingPrice(String(product.sellingPrice || product.price || ""));
    setEditProductCategoryId(product.categoryId || "");
    setEditProductStock(product.stock === -1 || product.stock === undefined ? "" : String(product.stock));
    setEditProductImages(product.images || []);
    setEditProductNewImages([]);
  };

  const cancelEditProduct = () => {
    setEditingProductId(null);
    editProductNewImages.forEach(img => URL.revokeObjectURL(img.preview));
    setEditProductNewImages([]);
  };

  const handleEditImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newPreviews = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setEditProductNewImages(prev => [...prev, ...newPreviews]);
  };

  const removeEditExistingImage = (index: number) => {
    setEditProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeEditNewImage = (index: number) => {
    setEditProductNewImages(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const handleSaveProduct = async () => {
    if (!editingProductId || !editProductName || !editProductSellingPrice) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }

    setEditSaving(true);
    try {
      let newImageUrls: string[] = [];
      if (editProductNewImages.length > 0) {
        const files = editProductNewImages.map(p => p.file);
        const results = await uploadMultipleImages(files, "/api/upload/product-images");
        newImageUrls = results.map(r => r.objectPath);
      }

      const allImages = [...editProductImages, ...newImageUrls];
      const mrp = Number(editProductMrp) || Number(editProductSellingPrice);
      const selling = Number(editProductSellingPrice);
      const stockVal = editProductStock === "" ? -1 : parseInt(editProductStock);

      await updateProduct(editingProductId, {
        name: editProductName,
        description: editProductDescription,
        price: selling,
        mrpPrice: mrp,
        sellingPrice: selling,
        categoryId: editProductCategoryId,
        images: allImages.length > 0 ? allImages : undefined,
        stock: stockVal,
      });

      cancelEditProduct();
      toast({ title: "Product updated successfully" });
    } catch (err) {
      toast({ title: "Failed to update product", variant: "destructive" });
    }
    setEditSaving(false);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBannerUploading(true);
    const result = await uploadImage(file, "/api/upload/hero-banner");
    if (result) {
      addBanner(result.objectPath);
      toast({ title: "Banner uploaded" });
    }
    setBannerUploading(false);
    if (bannerFileRef.current) bannerFileRef.current.value = "";
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoUploading(true);
    const result = await uploadImage(file, "/api/upload/logo");
    if (result) {
      updateLogo(result.objectPath);
      toast({ title: "Logo uploaded" });
    }
    setLogoUploading(false);
    if (logoFileRef.current) logoFileRef.current.value = "";
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setQrUploading(true);
    const result = await uploadImage(file, "/api/upload/qr-code");
    if (result) {
      updatePaymentSettings({ ...paymentSettings, qrCode: result.objectPath });
      toast({ title: "QR code uploaded" });
    }
    setQrUploading(false);
    if (qrFileRef.current) qrFileRef.current.value = "";
  };

  const handleRemoveQr = () => {
    updatePaymentSettings({ ...paymentSettings, qrCode: "" });
    toast({ title: "QR code removed" });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName) return;
    await addCategory(newCategoryName);
    setNewCategoryName("");
    toast({ title: "Category added" });
  };

  const handleDeleteOrder = async (orderID: string) => {
    await deleteOrder(orderID);
    setDeleteConfirmOrder(null);
    toast({ title: `Order ${orderID} deleted` });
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
                    data-testid="input-admin-password"
                  />
                </div>
                <Button type="submit" className="w-full" data-testid="button-admin-login">Login</Button>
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
          <TabsList className="grid w-full grid-cols-5 mb-8 h-12">
            <TabsTrigger value="products" className="text-base font-medium">Products</TabsTrigger>
            <TabsTrigger value="categories" className="text-base font-medium">Categories</TabsTrigger>
            <TabsTrigger value="banners" className="text-base font-medium">Banners</TabsTrigger>
            <TabsTrigger value="orders" className="text-base font-medium">Orders</TabsTrigger>
            <TabsTrigger value="settings" className="text-base font-medium">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Product</CardTitle>
                <CardDescription>Upload product images directly from your device</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Product Name *</Label>
                    <Input value={newProductName} onChange={(e) => setNewProductName(e.target.value)} placeholder="e.g. Premium Oudh" data-testid="input-product-name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Category *</Label>
                    <Select value={newProductCategoryId} onValueChange={setNewProductCategoryId}>
                      <SelectTrigger data-testid="select-product-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Description</Label>
                    <textarea
                      value={newProductDescription}
                      onChange={(e) => setNewProductDescription(e.target.value)}
                      placeholder="Product description..."
                      className="w-full min-h-[60px] rounded-md border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                      data-testid="input-product-description"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>MRP (₹)</Label>
                    <Input type="number" value={newProductMrp} onChange={(e) => setNewProductMrp(e.target.value)} placeholder="e.g. 350" data-testid="input-product-mrp" />
                  </div>
                  <div className="space-y-2">
                    <Label>Selling Price (₹) *</Label>
                    <Input type="number" value={newProductSellingPrice} onChange={(e) => setNewProductSellingPrice(e.target.value)} placeholder="e.g. 250" data-testid="input-product-selling-price" />
                  </div>
                  <div className="space-y-2">
                    <Label>Stock Quantity</Label>
                    <Input type="number" value={newProductStock} onChange={(e) => setNewProductStock(e.target.value)} placeholder="Leave empty for unlimited" data-testid="input-product-stock" />
                    <p className="text-[10px] text-muted-foreground">Set to 0 for "Out of Stock". Leave empty for unlimited.</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Product Images</Label>
                    <div
                      className="border-2 border-dashed border-primary/30 rounded-lg p-4 text-center cursor-pointer hover:border-primary/60 transition-colors"
                      onClick={() => productFileRef.current?.click()}
                    >
                      <input
                        ref={productFileRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleProductImageSelect}
                        className="hidden"
                        data-testid="input-product-images"
                      />
                      <Upload className="w-8 h-8 mx-auto text-primary/40 mb-2" />
                      <p className="text-sm text-muted-foreground">Click to select images</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP</p>
                    </div>
                  </div>
                </div>

                {productImagePreviews.length > 0 && (
                  <div className="mt-4">
                    <Label className="text-sm mb-2 block">Image Previews</Label>
                    <div className="flex flex-wrap gap-3">
                      {productImagePreviews.map((item, idx) => (
                        <div key={idx} className="relative group">
                          <img src={item.preview} alt={`Preview ${idx + 1}`} className="w-20 h-20 object-cover rounded-lg border" />
                          <button
                            onClick={() => removeProductImagePreview(idx)}
                            className="absolute -top-2 -right-2 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleAddProduct}
                  disabled={isUploading}
                  className="mt-6 w-full bg-secondary text-primary hover:bg-secondary/80"
                  data-testid="button-add-product"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading ({progress}%)...
                    </>
                  ) : (
                    "Add Product"
                  )}
                </Button>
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
                    data-testid="input-search-products"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {filteredProducts.map(product => (
                    <div key={product.id} className="border rounded-lg overflow-hidden" data-testid={`card-product-${product.id}`}>
                      <div className="flex items-center gap-4 p-3 hover:bg-muted/50 transition-colors">
                        <div className="h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                          <img src={product.images?.[0] || "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{product.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {(product.mrpPrice && product.mrpPrice > (product.sellingPrice || product.price)) ? (
                              <><span className="line-through">₹{product.mrpPrice}</span> → </>
                            ) : null}
                            <span className="font-semibold text-primary">₹{product.sellingPrice || product.price}</span>
                            {' '}• {categories.find(c => c.id === product.categoryId)?.name || 'Unknown'}
                            {' '}• {product.images?.length || 0} image(s)
                            {product.stock === 0 && <span className="text-red-600 font-semibold"> • Out of Stock</span>}
                            {product.stock !== undefined && product.stock > 0 && product.stock <= 5 && <span className="text-amber-600 font-semibold"> • Only {product.stock} left</span>}
                          </p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => startEditProduct(product)} className="text-primary hover:bg-primary/10 flex-shrink-0" data-testid={`button-edit-product-${product.id}`}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteProduct(product.id)} className="text-destructive hover:bg-destructive/10 flex-shrink-0" data-testid={`button-delete-product-${product.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {editingProductId === product.id && (
                        <div className="border-t bg-muted/30 p-4 space-y-4 animate-in slide-in-from-top-2">
                          <div className="grid gap-3 md:grid-cols-2">
                            <div className="space-y-1">
                              <Label className="text-xs">Product Name *</Label>
                              <Input value={editProductName} onChange={(e) => setEditProductName(e.target.value)} data-testid="input-edit-product-name" />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Category *</Label>
                              <Select value={editProductCategoryId} onValueChange={setEditProductCategoryId}>
                                <SelectTrigger data-testid="select-edit-product-category">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.map(c => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1 md:col-span-2">
                              <Label className="text-xs">Description</Label>
                              <textarea
                                value={editProductDescription}
                                onChange={(e) => setEditProductDescription(e.target.value)}
                                className="w-full min-h-[60px] rounded-md border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20"
                                data-testid="input-edit-product-description"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">MRP (₹)</Label>
                              <Input type="number" value={editProductMrp} onChange={(e) => setEditProductMrp(e.target.value)} data-testid="input-edit-product-mrp" />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Selling Price (₹) *</Label>
                              <Input type="number" value={editProductSellingPrice} onChange={(e) => setEditProductSellingPrice(e.target.value)} data-testid="input-edit-product-selling-price" />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Stock Quantity</Label>
                              <Input type="number" value={editProductStock} onChange={(e) => setEditProductStock(e.target.value)} placeholder="Empty = unlimited" data-testid="input-edit-product-stock" />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs">Product Images</Label>
                            <div className="flex flex-wrap gap-2">
                              {editProductImages.map((img, idx) => (
                                <div key={idx} className="relative group">
                                  <img src={img} alt={`Image ${idx + 1}`} className="w-16 h-16 object-cover rounded-md border" />
                                  <button
                                    onClick={() => removeEditExistingImage(idx)}
                                    className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    data-testid={`button-remove-edit-image-${idx}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                              {editProductNewImages.map((img, idx) => (
                                <div key={`new-${idx}`} className="relative group">
                                  <img src={img.preview} alt={`New ${idx + 1}`} className="w-16 h-16 object-cover rounded-md border border-green-400" />
                                  <button
                                    onClick={() => removeEditNewImage(idx)}
                                    className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    data-testid={`button-remove-edit-new-image-${idx}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                              <button
                                onClick={() => editImageFileRef.current?.click()}
                                className="w-16 h-16 border-2 border-dashed border-primary/30 rounded-md flex items-center justify-center hover:border-primary/60 transition-colors"
                                data-testid="button-add-edit-image"
                              >
                                <Upload className="w-5 h-5 text-primary/40" />
                              </button>
                              <input
                                ref={editImageFileRef}
                                type="file"
                                multiple
                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                onChange={handleEditImageSelect}
                                className="hidden"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button
                              onClick={handleSaveProduct}
                              disabled={editSaving}
                              className="bg-secondary text-primary hover:bg-secondary/80"
                              data-testid="button-save-edit-product"
                            >
                              {editSaving ? (
                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                              ) : "Save Changes"}
                            </Button>
                            <Button variant="outline" onClick={cancelEditProduct} data-testid="button-cancel-edit-product">
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {filteredProducts.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">No products found.</p>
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
                    data-testid="input-category-name"
                  />
                  <Button onClick={handleAddCategory} className="bg-secondary text-primary hover:bg-secondary/80" data-testid="button-add-category">Add Category</Button>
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

          <TabsContent value="banners" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add Hero Banner</CardTitle>
                <CardDescription>Upload images for the home page carousel</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${bannerUploading ? 'border-primary/60 bg-primary/5' : 'border-primary/30 hover:border-primary/60'}`}
                  onClick={() => !bannerUploading && bannerFileRef.current?.click()}
                >
                  <input
                    ref={bannerFileRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleBannerUpload}
                    className="hidden"
                    data-testid="input-banner-upload"
                  />
                  {bannerUploading ? (
                    <>
                      <Loader2 className="w-10 h-10 mx-auto text-primary animate-spin mb-3" />
                      <p className="text-sm text-primary font-medium">Uploading banner...</p>
                    </>
                  ) : (
                    <>
                      <Image className="w-10 h-10 mx-auto text-primary/40 mb-3" />
                      <p className="text-sm text-muted-foreground">Click to upload a banner image</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WebP</p>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Existing Banners</CardTitle>
                <CardDescription>Lower display order number appears first in the slider</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[...banners].sort((a, b) => a.sortOrder - b.sortOrder).map(banner => (
                    <div key={banner.id} className="relative group rounded-xl overflow-hidden border bg-white shadow-sm" data-testid={`card-banner-${banner.id}`}>
                      <img src={banner.image} alt="Banner" className="w-full h-40 object-contain bg-black" />
                      <div className="p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Label className="text-xs whitespace-nowrap">Display Order:</Label>
                          <Input
                            type="number"
                            value={banner.sortOrder}
                            onChange={(e) => updateBannerOrder(banner.id, parseInt(e.target.value) || 0)}
                            className="h-7 w-20 text-xs"
                            data-testid={`input-banner-order-${banner.id}`}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant={banner.enabled ? "default" : "secondary"}
                            size="sm"
                            className="flex-1 text-xs h-7"
                            onClick={() => toggleBanner(banner.id)}
                            data-testid={`button-toggle-banner-${banner.id}`}
                          >
                            {banner.enabled ? (
                              <><Eye className="w-3 h-3 mr-1" /> Enabled</>
                            ) : (
                              <><EyeOff className="w-3 h-3 mr-1" /> Disabled</>
                            )}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-7"
                            onClick={() => deleteBanner(banner.id)}
                            data-testid={`button-delete-banner-${banner.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      {!banner.enabled && (
                        <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
                          Disabled
                        </div>
                      )}
                    </div>
                  ))}
                  {banners.length === 0 && (
                    <p className="text-center text-muted-foreground py-8 col-span-full">No banners found. Upload your first banner above.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>Manage all orders — view details, update status, or delete</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No orders found.</p>
                  ) : (
                    orders.map((order: any) => (
                      <div key={order.orderID} className="p-4 border rounded-xl bg-white shadow-sm space-y-3" data-testid={`card-order-${order.orderID}`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs font-bold text-primary block">{order.orderID}</span>
                            <span className="text-[10px] text-muted-foreground">{order.date}</span>
                          </div>
                          <div className="text-right flex items-start gap-2">
                            <div>
                              <span className="text-sm font-bold block text-primary">Rs {order.total}</span>
                              <span className="text-[10px] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full uppercase font-bold">
                                {order.areaType}
                              </span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={() => setExpandedOrder(expandedOrder === order.orderID ? null : order.orderID)}
                              data-testid={`button-view-order-${order.orderID}`}
                            >
                              {expandedOrder === order.orderID ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-muted-foreground">Payment:</span>
                            <span className="text-[10px] font-medium">{order.paymentMethod || "N/A"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              (order.paymentStatus === "Confirmed" || order.paymentStatus === "Cash on Delivery")
                                ? 'bg-green-100 text-green-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {order.paymentStatus || "Pending"}
                            </span>
                            {order.paymentStatus === "Pending Payment" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 text-[10px] px-2 border-green-500 text-green-600 hover:bg-green-50"
                                onClick={() => {
                                  updateOrderStatus(order.orderID, "Confirmed");
                                  toast({ title: `Payment confirmed for ${order.orderID}` });
                                }}
                                data-testid={`button-confirm-payment-${order.orderID}`}
                              >
                                Confirm Payment
                              </Button>
                            )}
                          </div>
                        </div>

                        {expandedOrder === order.orderID && (
                          <div className="animate-in slide-in-from-top-2 duration-200">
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
                                <p className="text-muted-foreground">{order.address}</p>
                              </div>
                            </div>
                            <div className="bg-muted/30 p-2 rounded-lg space-y-1 mt-2">
                              {order.items.map((item: any, idx: number) => (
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
                        )}

                        <div className="flex items-center gap-2 pt-1 border-t border-border/30">
                          {deleteConfirmOrder === order.orderID ? (
                            <div className="flex items-center gap-2 w-full">
                              <span className="text-xs text-destructive font-medium flex-1">Are you sure you want to delete this order?</span>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => handleDeleteOrder(order.orderID)}
                                data-testid={`button-confirm-delete-order-${order.orderID}`}
                              >
                                Yes, Delete
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => setDeleteConfirmOrder(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteConfirmOrder(order.orderID)}
                              data-testid={`button-delete-order-${order.orderID}`}
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Delete Order
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Store Logo</CardTitle>
                <CardDescription>Upload your store logo to display in the header</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <div className="flex-shrink-0">
                    {logo ? (
                      <img src={logo} alt="Store Logo" className="w-20 h-20 object-contain rounded-lg border bg-white p-1" />
                    ) : (
                      <div className="w-20 h-20 rounded-lg border-2 border-dashed border-primary/20 flex items-center justify-center">
                        <Image className="w-8 h-8 text-primary/20" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div
                      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${logoUploading ? 'border-primary/60 bg-primary/5' : 'border-primary/30 hover:border-primary/60'}`}
                      onClick={() => !logoUploading && logoFileRef.current?.click()}
                    >
                      <input
                        ref={logoFileRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleLogoUpload}
                        className="hidden"
                        data-testid="input-logo-upload"
                      />
                      {logoUploading ? (
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                          <span className="text-sm text-primary">Uploading...</span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-6 h-6 mx-auto text-primary/40 mb-1" />
                          <p className="text-xs text-muted-foreground">Click to upload logo</p>
                        </>
                      )}
                    </div>
                    {logo && (
                      <Button variant="ghost" size="sm" className="mt-2 text-destructive text-xs" onClick={() => updateLogo("")}>
                        Remove Logo
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
                <CardDescription>Configure your UPI ID and QR code for customer payments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input
                    id="storeName"
                    value={paymentSettings.storeName || ""}
                    onChange={(e) => updatePaymentSettings({ ...paymentSettings, storeName: e.target.value })}
                    placeholder="Madina Islamic Store"
                    data-testid="input-store-name"
                  />
                  <p className="text-[10px] text-muted-foreground">Used in UPI deep link as payee name</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    value={paymentSettings.upiId}
                    onChange={(e) => updatePaymentSettings({ ...paymentSettings, upiId: e.target.value })}
                    placeholder="e.g. yourname@upi"
                    data-testid="input-upi-id"
                  />
                </div>

                <div className="space-y-2">
                  <Label>UPI QR Code</Label>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      {paymentSettings.qrCode ? (
                        <img src={paymentSettings.qrCode} alt="QR Code" className="w-32 h-32 object-contain border rounded-lg p-1 bg-white" />
                      ) : (
                        <div className="w-32 h-32 rounded-lg border-2 border-dashed border-primary/20 flex items-center justify-center">
                          <Image className="w-8 h-8 text-primary/20" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div
                        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${qrUploading ? 'border-primary/60 bg-primary/5' : 'border-primary/30 hover:border-primary/60'}`}
                        onClick={() => !qrUploading && qrFileRef.current?.click()}
                      >
                        <input
                          ref={qrFileRef}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleQrUpload}
                          className="hidden"
                          data-testid="input-qr-upload"
                        />
                        {qrUploading ? (
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            <span className="text-sm text-primary">Uploading...</span>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-6 h-6 mx-auto text-primary/40 mb-1" />
                            <p className="text-xs text-muted-foreground">{paymentSettings.qrCode ? "Replace QR code" : "Upload QR code"}</p>
                          </>
                        )}
                      </div>
                      {paymentSettings.qrCode && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive text-xs"
                          onClick={handleRemoveQr}
                          data-testid="button-remove-qr"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          Remove QR Code
                        </Button>
                      )}
                      <p className="text-[10px] text-muted-foreground">If QR code is removed, the QR payment option will be hidden from checkout.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
