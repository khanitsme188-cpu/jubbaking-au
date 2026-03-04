import type { Express, Request, Response, NextFunction } from "express";
import { type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ADMIN_PASSWORD = "adminirshad5285";

let wss: WebSocketServer;

function broadcastUpdate(type: string, payload: any) {
  if (!wss) return;
  const message = JSON.stringify({ type, payload });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

function adminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["x-admin-password"];
  if (authHeader !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  registerObjectStorageRoutes(app);

  wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  wss.on("connection", (ws) => {
    ws.on("error", console.error);
  });

  const objectStorageService = new ObjectStorageService();

  const createUploadHandler = (folder: string) => {
    return async (req: any, res: any) => {
      try {
        const { name, size, contentType } = req.body;

        if (!name) {
          return res.status(400).json({ error: "Missing required field: name" });
        }

        if (contentType && !ALLOWED_TYPES.includes(contentType)) {
          return res.status(400).json({ error: "Only jpg, jpeg, png, webp images are allowed" });
        }

        if (size && size > MAX_FILE_SIZE) {
          return res.status(400).json({ error: "File size must be under 5MB" });
        }

        const uploadURL = await objectStorageService.getObjectEntityUploadURL();
        const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

        res.json({
          uploadURL,
          objectPath,
          folder,
          metadata: { name, size, contentType },
        });
      } catch (error) {
        console.error(`Error generating upload URL for ${folder}:`, error);
        res.status(500).json({ error: "Failed to generate upload URL" });
      }
    };
  };

  app.post("/api/upload/product-images", createUploadHandler("products"));
  app.post("/api/upload/hero-banner", createUploadHandler("hero-banners"));
  app.post("/api/upload/logo", createUploadHandler("logos"));
  app.post("/api/upload/qr-code", createUploadHandler("qr-codes"));

  // --- Products ---
  app.get("/api/products", async (_req, res) => {
    try {
      const allProducts = await storage.getProducts();
      res.json(allProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", adminAuth, async (req, res) => {
    try {
      const { name, description, categoryId, mrpPrice, sellingPrice, images, stock } = req.body;
      if (!name || !categoryId || sellingPrice == null) {
        return res.status(400).json({ error: "Missing required fields: name, categoryId, sellingPrice" });
      }
      const product = await storage.createProduct({
        name,
        description: description || "",
        categoryId,
        mrpPrice: mrpPrice || sellingPrice,
        sellingPrice,
        images: images || [],
        stock: stock ?? -1,
      });
      broadcastUpdate("PRODUCT_ADDED", product);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", adminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updated = await storage.updateProduct(id, updates);
      if (!updated) {
        return res.status(404).json({ error: "Product not found" });
      }
      broadcastUpdate("PRODUCT_UPDATED", updated);
      res.json(updated);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", adminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProduct(id);
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      broadcastUpdate("PRODUCT_DELETED", { id });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // --- Categories ---
  app.get("/api/categories", async (_req, res) => {
    try {
      const allCategories = await storage.getCategories();
      res.json(allCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", adminAuth, async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Missing required field: name" });
      }
      const category = await storage.createCategory({ name });
      broadcastUpdate("CATEGORY_ADDED", category);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  app.delete("/api/categories/:id", adminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({ error: "Category not found" });
      }
      broadcastUpdate("CATEGORY_DELETED", { id });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // --- Reviews ---
  app.get("/api/reviews/:productId", async (req, res) => {
    try {
      const productReviews = await storage.getReviewsByProduct(req.params.productId);
      res.json(productReviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const { productId, rating, comment, customerName } = req.body;
      if (!productId || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "productId and rating (1-5) are required" });
      }
      const review = await storage.createReview({
        productId,
        rating,
        comment: comment || "",
        customerName: customerName || "Anonymous",
      });
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.delete("/api/reviews/:id", adminAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteReview(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Review not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting review:", error);
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  app.get("/api/ratings", async (_req, res) => {
    try {
      const ratings = await storage.getAllProductRatings();
      res.json(ratings);
    } catch (error) {
      console.error("Error fetching ratings:", error);
      res.status(500).json({ error: "Failed to fetch ratings" });
    }
  });

  // --- Hero Banners ---
  app.get("/api/banners", async (_req, res) => {
    try {
      const allBanners = await storage.getBanners();
      res.json(allBanners);
    } catch (error) {
      console.error("Error fetching banners:", error);
      res.status(500).json({ error: "Failed to fetch banners" });
    }
  });

  app.post("/api/banners", adminAuth, async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Missing required field: image" });
      }
      const banner = await storage.createBanner({ image, enabled: true });
      broadcastUpdate("BANNER_ADDED", banner);
      res.status(201).json(banner);
    } catch (error) {
      console.error("Error creating banner:", error);
      res.status(500).json({ error: "Failed to create banner" });
    }
  });

  app.put("/api/banners/:id", adminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const updated = await storage.updateBanner(id, updates);
      if (!updated) {
        return res.status(404).json({ error: "Banner not found" });
      }
      broadcastUpdate("BANNER_UPDATED", updated);
      res.json(updated);
    } catch (error) {
      console.error("Error updating banner:", error);
      res.status(500).json({ error: "Failed to update banner" });
    }
  });

  app.delete("/api/banners/:id", adminAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteBanner(id);
      if (!deleted) {
        return res.status(404).json({ error: "Banner not found" });
      }
      broadcastUpdate("BANNER_DELETED", { id });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting banner:", error);
      res.status(500).json({ error: "Failed to delete banner" });
    }
  });

  // --- Orders ---
  app.get("/api/orders", adminAuth, async (_req, res) => {
    try {
      const allOrders = await storage.getOrders();
      res.json(allOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { customerName, phone, address, nearbyMasjid, areaType, items, subtotal, delivery, discount, total, paymentMethod, paymentStatus } = req.body;
      if (!customerName || !phone || !address || !items || !total || !paymentMethod) {
        return res.status(400).json({ error: "Missing required order fields" });
      }

      const orderNum = await storage.getNextOrderNumber();
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0].replace(/-/g, '');
      const orderID = `MIS-${dateStr}-${orderNum.toString().padStart(4, '0')}`;

      const order = await storage.createOrder({
        orderID,
        customerName,
        phone,
        address,
        nearbyMasjid: nearbyMasjid || "",
        areaType: areaType || "",
        items,
        subtotal,
        delivery: delivery || 0,
        discount: discount || 0,
        total,
        paymentMethod,
        paymentStatus: paymentStatus || "Pending Payment",
      });
      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.put("/api/orders/:orderID/status", adminAuth, async (req, res) => {
    try {
      const { orderID } = req.params;
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Missing required field: status" });
      }
      const updated = await storage.updateOrderStatus(orderID, status);
      if (!updated) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  app.delete("/api/orders/:orderID", adminAuth, async (req, res) => {
    try {
      const { orderID } = req.params;
      const deleted = await storage.deleteOrder(orderID);
      if (!deleted) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting order:", error);
      res.status(500).json({ error: "Failed to delete order" });
    }
  });

  // --- Wishlist ---
  app.get("/api/wishlist/:deviceId", async (req, res) => {
    try {
      const items = await storage.getWishlist(req.params.deviceId);
      res.json(items.map(i => i.productId));
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ error: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", async (req, res) => {
    try {
      const { deviceId, productId } = req.body;
      if (!deviceId || !productId) {
        return res.status(400).json({ error: "Missing required fields: deviceId, productId" });
      }
      await storage.addToWishlist({ deviceId, productId });
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ error: "Failed to add to wishlist" });
    }
  });

  app.delete("/api/wishlist/:deviceId/:productId", async (req, res) => {
    try {
      const { deviceId, productId } = req.params;
      await storage.removeFromWishlist(deviceId, productId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ error: "Failed to remove from wishlist" });
    }
  });

  // --- Store Settings ---
  app.get("/api/store-settings", async (_req, res) => {
    try {
      const settings = await storage.getAllStoreSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching store settings:", error);
      res.status(500).json({ error: "Failed to fetch store settings" });
    }
  });

  app.put("/api/store-settings", adminAuth, async (req, res) => {
    try {
      const updates = req.body;
      for (const [key, value] of Object.entries(updates)) {
        await storage.setStoreSetting(key, String(value));
      }
      const settings = await storage.getAllStoreSettings();
      broadcastUpdate("SETTINGS_UPDATED", settings);
      res.json(settings);
    } catch (error) {
      console.error("Error updating store settings:", error);
      res.status(500).json({ error: "Failed to update store settings" });
    }
  });

  return httpServer;
}
