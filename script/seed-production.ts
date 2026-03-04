import pg from "pg";

async function seedProduction() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  try {
    const { rows: devCategories } = await pool.query(
      "SELECT id FROM categories WHERE id = '85cd2f27-1b21-47ad-bbf9-f3cb36a5cba0'"
    );

    if (devCategories.length > 0) {
      console.log("Production database already has current data, skipping seed.");
      return;
    }

    console.log("Replacing old production data with current data...");

    const tablesToClear = ['wishlist_items', 'orders', 'hero_banners', 'store_settings', 'reviews', 'products', 'categories'];
    for (const table of tablesToClear) {
      try {
        await pool.query(`DELETE FROM ${table}`);
      } catch (e: any) {
        console.log(`Table ${table} may not exist yet, skipping: ${e.message}`);
      }
    }
    console.log("Old data cleared.");

    await pool.query(`
      INSERT INTO categories (id, name) VALUES
        ('85cd2f27-1b21-47ad-bbf9-f3cb36a5cba0', 'Attar'),
        ('10665d7e-e382-49f1-b829-e09ea8f9ae17', 'Prayer Caps'),
        ('9ad1f1d1-d35c-41af-89c7-3489c0253982', 'Islamic Books'),
        ('2ccf8e8b-de11-4ee7-a3f8-fae1a11bec0a', 'Dates & Honey'),
        ('05ebc35b-64c3-459b-8adb-86bade011515', 'Miswak')
      ON CONFLICT (id) DO NOTHING
    `);
    console.log("Categories seeded.");

    await pool.query(`
      INSERT INTO products (id, name, description, category_id, mrp_price, selling_price, images, stock, created_at) VALUES
        ('f7b62aba-1fe1-4abd-a4ca-9fabff08b8a5', 'Premium Oudh Attar', '', '85cd2f27-1b21-47ad-bbf9-f3cb36a5cba0', 350, 250, '["https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&q=80&w=400&h=400"]', -1, '2026-03-04 04:02:41.794341'),
        ('d980bab4-7c60-4b6e-829e-caaf2589500c', 'White Kufi Cap', '', '10665d7e-e382-49f1-b829-e09ea8f9ae17', 150, 100, '["https://images.unsplash.com/photo-1584026367329-873b223010c2?auto=format&fit=crop&q=80&w=400&h=400"]', -1, '2026-03-04 04:03:13.287465'),
        ('69eddd0b-797a-4ec4-9d93-1fc8ec6f664c', 'Ajwa Dates 500g', '', '2ccf8e8b-de11-4ee7-a3f8-fae1a11bec0a', 800, 600, '["https://images.unsplash.com/photo-1581331474665-a0b6e92e591d?auto=format&fit=crop&q=80&w=400&h=400"]', -1, '2026-03-04 04:03:13.363557'),
        ('3f4c4f80-4875-4b00-884e-3ee1280f7a0d', 'Seerat-un-Nabi Book', '', '9ad1f1d1-d35c-41af-89c7-3489c0253982', 450, 350, '["https://images.unsplash.com/photo-1542816417-0983c9c9ad53?auto=format&fit=crop&q=80&w=400&h=400"]', -1, '2026-03-04 04:03:13.403416'),
        ('d9c80ea4-6629-4237-9c6f-5b76d13c4233', 'Miswak', '', '05ebc35b-64c3-459b-8adb-86bade011515', 25, 20, '["/objects/uploads/25cb027f-2258-436e-8b99-12c25d8343d7"]', -1, '2026-03-04 04:06:36.331854')
      ON CONFLICT (id) DO NOTHING
    `);
    console.log("Products seeded.");

    await pool.query(`
      INSERT INTO reviews (id, product_id, rating, comment, customer_name, created_at) VALUES
        ('aa9cc89c-738d-4fc7-9e6f-6a5e6bfe935d', 'f7b62aba-1fe1-4abd-a4ca-9fabff08b8a5', 4, 'Great product quality', 'Test User', '2026-03-04 05:29:23.911421')
      ON CONFLICT (id) DO NOTHING
    `);
    console.log("Reviews seeded.");

    try {
      await pool.query(`
        INSERT INTO store_settings (id, key, value) VALUES
          (gen_random_uuid(), 'upiId', '9897164885@upi'),
          (gen_random_uuid(), 'storeName', 'Madina Islamic Store'),
          (gen_random_uuid(), 'qrCode', ''),
          (gen_random_uuid(), 'logo', '')
        ON CONFLICT (key) DO NOTHING
      `);
      console.log("Store settings seeded.");
    } catch (e: any) {
      console.log("Store settings table may not exist yet:", e.message);
    }

    console.log("Production database seeded successfully!");
  } catch (err) {
    console.error("Error seeding production database:", err);
  } finally {
    await pool.end();
  }
}

seedProduction();
