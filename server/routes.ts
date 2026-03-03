import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  registerObjectStorageRoutes(app);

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

  return httpServer;
}
