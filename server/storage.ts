import { db } from "./db";
import { products, categories, reviews } from "@shared/schema";
import type { Product, InsertProduct, Category, InsertCategory, Review, InsertReview } from "@shared/schema";
import { eq, desc, avg } from "drizzle-orm";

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
    const productReviews = await db.select().from(reviews).where(eq(reviews.productId, productId));
    if (productReviews.length === 0) return { avg: 0, count: 0 };
    const total = productReviews.reduce((sum, r) => sum + r.rating, 0);
    return { avg: Math.round((total / productReviews.length) * 10) / 10, count: productReviews.length };
  }

  async getAllProductRatings(): Promise<Record<string, { avg: number; count: number }>> {
    const allReviews = await db.select().from(reviews);
    const map: Record<string, { total: number; count: number }> = {};
    for (const r of allReviews) {
      if (!map[r.productId]) map[r.productId] = { total: 0, count: 0 };
      map[r.productId].total += r.rating;
      map[r.productId].count += 1;
    }
    const result: Record<string, { avg: number; count: number }> = {};
    for (const [pid, data] of Object.entries(map)) {
      result[pid] = { avg: Math.round((data.total / data.count) * 10) / 10, count: data.count };
    }
    return result;
  }
}

export const storage = new DatabaseStorage();
