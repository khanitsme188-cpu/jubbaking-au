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

  return httpServer;
}
