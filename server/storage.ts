import { db } from "./db";
import { products, categories, reviews, heroBanners, orders, wishlistItems, storeSettings } from "@shared/schema";
import type {
  Product, InsertProduct,
  Category, InsertCategory,
  Review, InsertReview,
  HeroBanner, InsertHeroBanner,
  Order, InsertOrder,
  WishlistItem, InsertWishlistItem,
  StoreSetting, InsertStoreSetting,
} from "@shared/schema";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  deleteCategory(id: string): Promise<boolean>;

  getReviewsByProduct(productId: string): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  deleteReview(id: string): Promise<boolean>;
  getAverageRating(productId: string): Promise<{ avg: number; count: number }>;
  getAllProductRatings(): Promise<Record<string, { avg: number; count: number }>>;

  getBanners(): Promise<HeroBanner[]>;
  createBanner(banner: InsertHeroBanner): Promise<HeroBanner>;
  updateBanner(id: string, updates: Partial<InsertHeroBanner>): Promise<HeroBanner | undefined>;
  deleteBanner(id: string): Promise<boolean>;

  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderByOrderID(orderID: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(orderID: string, status: string): Promise<Order | undefined>;
  deleteOrder(orderID: string): Promise<boolean>;
  getNextOrderNumber(): Promise<number>;

  getWishlist(deviceId: string): Promise<WishlistItem[]>;
  addToWishlist(item: InsertWishlistItem): Promise<WishlistItem>;
  removeFromWishlist(deviceId: string, productId: string): Promise<boolean>;

  getStoreSetting(key: string): Promise<string | undefined>;
  setStoreSetting(key: string, value: string): Promise<StoreSetting>;
  getAllStoreSettings(): Promise<Record<string, string>>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    return db.select().from(products).orderBy(products.createdAt);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  async getReviewsByProduct(productId: string): Promise<Review[]> {
    return db.select().from(reviews).where(eq(reviews.productId, productId)).orderBy(desc(reviews.createdAt));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async deleteReview(id: string): Promise<boolean> {
    const result = await db.delete(reviews).where(eq(reviews.id, id)).returning();
    return result.length > 0;
  }

  async getAverageRating(productId: string): Promise<{ avg: number; count: number }> {
    const result = await db
      .select({
        avg: sql<number>`COALESCE(ROUND(AVG(${reviews.rating})::numeric, 1), 0)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));
    const row = result[0];
    return { avg: Number(row?.avg ?? 0), count: Number(row?.count ?? 0) };
  }

  async getAllProductRatings(): Promise<Record<string, { avg: number; count: number }>> {
    const rows = await db
      .select({
        productId: reviews.productId,
        avg: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 1)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .groupBy(reviews.productId);

    const result: Record<string, { avg: number; count: number }> = {};
    for (const row of rows) {
      result[row.productId] = { avg: Number(row.avg), count: Number(row.count) };
    }
    return result;
  }

  async getBanners(): Promise<HeroBanner[]> {
    return db.select().from(heroBanners).orderBy(heroBanners.sortOrder);
  }

  async createBanner(banner: InsertHeroBanner): Promise<HeroBanner> {
    const [newBanner] = await db.insert(heroBanners).values(banner).returning();
    return newBanner;
  }

  async updateBanner(id: string, updates: Partial<InsertHeroBanner>): Promise<HeroBanner | undefined> {
    const [updated] = await db
      .update(heroBanners)
      .set(updates)
      .where(eq(heroBanners.id, id))
      .returning();
    return updated;
  }

  async deleteBanner(id: string): Promise<boolean> {
    const result = await db.delete(heroBanners).where(eq(heroBanners.id, id)).returning();
    return result.length > 0;
  }

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByOrderID(orderID: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderID, orderID));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(orderID: string, status: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ paymentStatus: status })
      .where(eq(orders.orderID, orderID))
      .returning();
    return updated;
  }

  async deleteOrder(orderID: string): Promise<boolean> {
    const result = await db.delete(orders).where(eq(orders.orderID, orderID)).returning();
    return result.length > 0;
  }

  async getNextOrderNumber(): Promise<number> {
    const result = await db.execute(sql`
      SELECT COALESCE(
        (SELECT CAST(SPLIT_PART(order_id, '-', 3) AS integer) FROM orders ORDER BY created_at DESC LIMIT 1),
        0
      ) + 1 AS next_num
    `);
    return Number((result as any).rows?.[0]?.next_num ?? 1);
  }

  async getWishlist(deviceId: string): Promise<WishlistItem[]> {
    return db.select().from(wishlistItems).where(eq(wishlistItems.deviceId, deviceId));
  }

  async addToWishlist(item: InsertWishlistItem): Promise<WishlistItem> {
    const existing = await db
      .select()
      .from(wishlistItems)
      .where(and(eq(wishlistItems.deviceId, item.deviceId), eq(wishlistItems.productId, item.productId)));
    if (existing.length > 0) return existing[0];
    const [newItem] = await db.insert(wishlistItems).values(item).returning();
    return newItem;
  }

  async removeFromWishlist(deviceId: string, productId: string): Promise<boolean> {
    const result = await db
      .delete(wishlistItems)
      .where(and(eq(wishlistItems.deviceId, deviceId), eq(wishlistItems.productId, productId)))
      .returning();
    return result.length > 0;
  }

  async getStoreSetting(key: string): Promise<string | undefined> {
    const [setting] = await db.select().from(storeSettings).where(eq(storeSettings.key, key));
    return setting?.value;
  }

  async setStoreSetting(key: string, value: string): Promise<StoreSetting> {
    const existing = await db.select().from(storeSettings).where(eq(storeSettings.key, key));
    if (existing.length > 0) {
      const [updated] = await db
        .update(storeSettings)
        .set({ value })
        .where(eq(storeSettings.key, key))
        .returning();
      return updated;
    }
    const [newSetting] = await db.insert(storeSettings).values({ key, value }).returning();
    return newSetting;
  }

  async getAllStoreSettings(): Promise<Record<string, string>> {
    const rows = await db.select().from(storeSettings);
    const result: Record<string, string> = {};
    for (const row of rows) {
      result[row.key] = row.value;
    }
    return result;
  }
}

export const storage = new DatabaseStorage();
