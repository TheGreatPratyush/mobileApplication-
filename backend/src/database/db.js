const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../../bharatbazaar.sqlite');
const db = new Database(dbPath);

// Enable foreign keys and WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      country TEXT DEFAULT 'United States',
      role TEXT DEFAULT 'buyer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sellers (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT NOT NULL,
      craft TEXT NOT NULL,
      region TEXT NOT NULL,
      state TEXT NOT NULL,
      rating REAL DEFAULT 4.8,
      verified INTEGER DEFAULT 1,
      verification_status TEXT DEFAULT 'Verified',
      bio TEXT,
      avatar TEXT,
      phone TEXT,
      email TEXT,
      msme_number TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      icon TEXT,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS regions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      state TEXT NOT NULL,
      cluster_type TEXT NOT NULL,
      description TEXT NOT NULL,
      cultural_heritage TEXT,
      specialities TEXT,
      artisan_count INTEGER DEFAULT 120,
      product_count INTEGER DEFAULT 18,
      image TEXT NOT NULL,
      hero_image TEXT
    );

    CREATE TABLE IF NOT EXISTS seasonal_collections (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      festival_name TEXT NOT NULL,
      banner_image TEXT NOT NULL,
      icon TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      region_id TEXT,
      price REAL NOT NULL,
      original_price REAL,
      weight_grams INTEGER DEFAULT 600,
      artisan_id TEXT,
      seller_name TEXT NOT NULL,
      origin TEXT NOT NULL,
      state TEXT NOT NULL,
      description TEXT NOT NULL,
      story TEXT,
      materials TEXT,
      dimensions TEXT,
      care_instructions TEXT,
      festival_tags TEXT,
      customs_tariff_code TEXT DEFAULT 'HS9703.00',
      image TEXT NOT NULL,
      gallery TEXT,
      rating REAL DEFAULT 4.8,
      reviews_count INTEGER DEFAULT 12,
      in_stock INTEGER DEFAULT 1,
      stock_quantity INTEGER DEFAULT 25,
      is_featured INTEGER DEFAULT 0,
      is_trending INTEGER DEFAULT 0,
      badge TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artisan_id) REFERENCES sellers(id),
      FOREIGN KEY (region_id) REFERENCES regions(id)
    );

    CREATE TABLE IF NOT EXISTS buyer_preferences (
      user_id TEXT PRIMARY KEY,
      destination_country TEXT DEFAULT 'United States',
      preferred_categories TEXT,
      preferred_regions TEXT,
      festival_interests TEXT,
      wedding_interests INTEGER DEFAULT 0,
      budget_range TEXT DEFAULT 'mid',
      notifications_enabled INTEGER DEFAULT 1,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS seller_verifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      business_name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      seller_type TEXT NOT NULL,
      cluster_name TEXT NOT NULL,
      msme_reg_no TEXT,
      product_categories TEXT,
      description TEXT,
      status TEXT DEFAULT 'Pending Review',
      reviewer_notes TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      reviewed_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      user_phone TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      destination_country TEXT DEFAULT 'United States',
      payment_method TEXT NOT NULL,
      payment_status TEXT DEFAULT 'Completed',
      subtotal REAL NOT NULL,
      delivery_fee REAL NOT NULL,
      handling_fee REAL DEFAULT 0,
      total REAL NOT NULL,
      total_weight_grams INTEGER DEFAULT 800,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      tracking_number TEXT,
      courier TEXT DEFAULT 'India Post International Speed Post',
      idempotency_key TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      title TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT,
      origin TEXT,
      seller_name TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL UNIQUE,
      tracking_number TEXT NOT NULL,
      destination_country TEXT NOT NULL,
      origin_hub TEXT NOT NULL,
      weight_grams INTEGER NOT NULL,
      postage_charge REAL NOT NULL,
      handling_charge REAL NOT NULL,
      total_shipping REAL NOT NULL,
      current_stage TEXT NOT NULL DEFAULT 'Order Placed',
      estimated_days TEXT DEFAULT '6-9 business days',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shipment_events (
      id TEXT PRIMARY KEY,
      shipment_id TEXT NOT NULL,
      stage TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      seller_avatar TEXT,
      product_id TEXT,
      product_title TEXT,
      last_message TEXT,
      last_message_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (seller_id) REFERENCES sellers(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      text TEXT NOT NULL,
      status TEXT DEFAULT 'sent',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS buyer_segments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      diaspora_countries TEXT NOT NULL,
      top_categories TEXT NOT NULL,
      top_regions TEXT NOT NULL,
      sample_patron_count INTEGER NOT NULL,
      growth_trend TEXT NOT NULL
    );
  `);

  try {
    db.exec('ALTER TABLE orders ADD COLUMN idempotency_key TEXT');
  } catch (e) {
    // Column already exists
  }

  seedInitialData();
}

function seedInitialData() {
  // 1. Seed Users (Buyer, Verified Seller, Pending Seller, Evaluator Admin)
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password, phone, address, country, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    'usr-demo-01',
    'Priya Sharma',
    'demo@bharatbazaar.com',
    'password123',
    '+1 (408) 555-0192',
    '428 Magnolia Blossom Way, San Jose, CA 95134, USA',
    'United States',
    'buyer'
  );

  insertUser.run(
    'usr-seller-01',
    'Ramesh Chandra Pal',
    'artisan@bharatbazaar.com',
    'password123',
    '+91 98310 12345',
    '14 Banamali Sarkar Street, Kumartuli, Kolkata, West Bengal - 700005',
    'India',
    'seller'
  );

  insertUser.run(
    'usr-seller-02',
    'Subhash Mandal',
    'newartisan@bharatbazaar.com',
    'password123',
    '+91 98320 67890',
    'Station Road, Joynagar Majilpur, South 24 Parganas, West Bengal - 743337',
    'India',
    'seller'
  );

  insertUser.run(
    'usr-admin-01',
    'Department of Posts Nodal Evaluator',
    'admin@bharatbazaar.com',
    'admin123',
    '+91 11 2309 6000',
    'Dak Bhawan, Sansad Marg, New Delhi - 110001',
    'India',
    'admin'
  );

  // 2. Seed Default Buyer Preferences
  const insertPref = db.prepare(`
    INSERT OR IGNORE INTO buyer_preferences (
      user_id, destination_country, preferred_categories, preferred_regions, festival_interests, wedding_interests, budget_range, notifications_enabled
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertPref.run(
    'usr-demo-01',
    'United States',
    JSON.stringify(['puja-samagri', 'handicrafts', 'textiles', 'regional-food']),
    JSON.stringify(['kumartuli', 'santiniketan', 'joynagar', 'jaipur']),
    JSON.stringify(['durga-puja', 'diwali']),
    1,
    'premium',
    1
  );

  // 3. Seed Regional Clusters (Featuring Kumartuli, Santiniketan, Joynagar, Bishnupur)
  const insertRegion = db.prepare(`
    INSERT OR IGNORE INTO regions (
      id, name, slug, state, cluster_type, description, cultural_heritage, specialities, artisan_count, product_count, image, hero_image
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const regionsData = [
    {
      id: 'reg-wb-01',
      name: 'Kumartuli, Kolkata',
      slug: 'kumartuli',
      state: 'West Bengal',
      cluster_type: 'Sacred Clay Sculpture & Puja Samagri Cluster',
      description: 'The world-renowned 300-year-old potters\' quarter along the Hooghly River, where generations of master mritshilpis craft sacred clay idols, Sholapith floral artwork, and ritual puja samagri.',
      cultural_heritage: 'Originating in the 18th century, Kumartuli is the spiritual beating heart of Durga Puja worldwide, exporting sacred pratimas and puja offerings across 80+ diaspora countries.',
      specialities: 'Eco-friendly riverbed clay idols, pith floral crowns (mukut), sacred brass panchpradeep, incense cones, puja decor',
      artisan_count: 450,
      product_count: 24,
      image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=1000&q=80'
    },
    {
      id: 'reg-wb-02',
      name: 'Santiniketan, Birbhum',
      slug: 'santiniketan',
      state: 'West Bengal',
      cluster_type: 'Tagore Heritage Leather Craft & Kantha Stitch Cluster',
      description: 'Pioneered under Gurudev Rabindranath Tagore\'s Sriniketan rural reconstruction movement. Celebrated globally for vegetable-tanned embossed leather and intricate running-stitch Kantha embroidery.',
      cultural_heritage: 'Blends indigenous Santhal tribal motifs with Bauhaus aesthetics introduced by Rabindranath Tagore and Nandalal Bose in the 1920s.',
      specialities: 'Embossed leather handbags, batik table runners, Kantha tussar silk stoles, hand-painted dokra stationery',
      artisan_count: 320,
      product_count: 19,
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=1000&q=80'
    },
    {
      id: 'reg-wb-03',
      name: 'Joynagar, South 24 Parganas',
      slug: 'joynagar',
      state: 'West Bengal',
      cluster_type: 'GI-Certified Heritage Confections & Regional Food',
      description: 'Famed home of the prestigious GI-tagged Joynagar Moa — an exotic melt-in-mouth winter sweet made using popped Kanakchur paddy, pure wild date palm Nolen Gur, and aromatic ghee.',
      cultural_heritage: 'First crafted in 1904 by Ashutosh Das, this seasonal delicacy holds GI certificate #505 and is in immense demand across Indian diaspora households during winter festivals.',
      specialities: 'GI Joynagar Moya, organic liquid Nolen Gur tubes, Gobindobhog rice, sundarban wild honey, ginger candy',
      artisan_count: 85,
      product_count: 12,
      image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=1000&q=80'
    },
    {
      id: 'reg-wb-04',
      name: 'Bishnupur, Bankura',
      slug: 'bishnupur',
      state: 'West Bengal',
      cluster_type: 'Malla Dynastic Terracotta & Baluchari Weaving',
      description: 'Ancient royal capital of the Malla kings, world-famous for the iconic terracotta Bankura horse figurine, burnt terracotta architectural plaques, and mythological Baluchari silk sarees.',
      cultural_heritage: 'Features GI-certified Baluchari weaving depicting Ramayana and Mahabharata episodes woven entirely in contrasting resham threads.',
      specialities: 'GI Terracotta Bankura horse, Baluchari silk sarees, Swarnachari brocades, terracotta windchimes & wall murals',
      artisan_count: 210,
      product_count: 16,
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=1000&q=80'
    },
    {
      id: 'reg-rj-01',
      name: 'Jaipur, Rajasthan',
      slug: 'jaipur',
      state: 'Rajasthan',
      cluster_type: 'Royal Quartz Blue Glaze & Kundan Enamel Cluster',
      description: 'Home of Persian-influenced low-fired blue glaze pottery and 22K gold Kundan Meenakari jewelry perfected under the royal Kachwaha dynasty.',
      cultural_heritage: 'GI-tagged Jaipur blue pottery uses Egyptian paste rather than clay, producing lightweight, luminous decorative vessels.',
      specialities: 'Hand-painted blue pottery vases, Kundan bridal jewellery, Jaipuri Sanganeri block prints',
      artisan_count: 280,
      product_count: 22,
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=1000&q=80'
    },
    {
      id: 'reg-up-01',
      name: 'Varanasi, Uttar Pradesh',
      slug: 'varanasi',
      state: 'Uttar Pradesh',
      cluster_type: 'GI Katan Silk & Royal Kadwa Zari Handloom',
      description: 'The world\'s oldest living handloom center where master Ansari weavers handcraft heirloom Banarasi silk sarees on pit-looms.',
      cultural_heritage: 'Certified GI handloom heritage producing the quintessential Indian wedding drape cherished across diaspora families.',
      specialities: 'Pure Katan silk sarees, antique gold zari dupattas, handwoven brocade stoles',
      artisan_count: 520,
      product_count: 30,
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
      hero_image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1000&q=80'
    }
  ];

  regionsData.forEach(r => {
    insertRegion.run(
      r.id, r.name, r.slug, r.state, r.cluster_type, r.description,
      r.cultural_heritage, r.specialities, r.artisan_count, r.product_count,
      r.image, r.hero_image
    );
  });

  // 4. Seed Categories (including Puja Samagri & Regional Food)
  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO categories (id, name, slug, description, icon, image)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const categoriesData = [
    {
      id: 'cat-01',
      name: 'Puja Samagri',
      slug: 'puja-samagri',
      description: 'Sacred clay idols, brass diyas, incense & authentic ritual samagri',
      icon: 'flame-outline',
      image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=600&q=80'
    },
    {
      id: 'cat-02',
      name: 'Handicrafts',
      slug: 'handicrafts',
      description: 'Exquisite handcrafted decor, metal art & woodwork',
      icon: 'color-palette-outline',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&q=80'
    },
    {
      id: 'cat-03',
      name: 'Textiles & Sarees',
      slug: 'textiles',
      description: 'Authentic Indian handlooms, Banarasi, Baluchari & Pashmina',
      icon: 'shirt-outline',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
    },
    {
      id: 'cat-04',
      name: 'Regional Food & Sweets',
      slug: 'regional-food',
      description: 'GI Joynagar Moya, Nolen Gur & traditional festive savouries',
      icon: 'nutrition-outline',
      image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&q=80'
    },
    {
      id: 'cat-05',
      name: 'Pottery & Terracotta',
      slug: 'pottery',
      description: 'Jaipur blue pottery, Bankura terracotta & earthen decor',
      icon: 'flower-outline',
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80'
    },
    {
      id: 'cat-06',
      name: 'Jewellery',
      slug: 'jewellery',
      description: 'Kundan Meenakari & Cuttack silver filigree jewellery',
      icon: 'diamond-outline',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80'
    }
  ];

  categoriesData.forEach(c => {
    insertCat.run(c.id, c.name, c.slug, c.description, c.icon, c.image);
  });

  // 5. Seed Seasonal Collections
  const insertSeason = db.prepare(`
    INSERT OR IGNORE INTO seasonal_collections (id, title, slug, description, festival_name, banner_image, icon)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seasonalData = [
    {
      id: 'sea-01',
      title: 'Durga Puja Sharodotsav Collection',
      slug: 'durga-puja',
      description: 'Kumartuli sanctified clay murtis, dhunuchi burners, Sholapith decor, and authentic Garad & Baluchari drapes for the festive season.',
      festival_name: 'Durga Puja',
      banner_image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=1000&q=80',
      icon: 'sparkles'
    },
    {
      id: 'sea-02',
      title: 'Deepawali Festival of Lights Collection',
      slug: 'diwali',
      description: 'Moradabad solid brass peacock diyas, Terracotta oil lamps, organic cotton wicks, and festive brass torans for Diwali celebrations abroad.',
      festival_name: 'Diwali',
      banner_image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1000&q=80',
      icon: 'flame'
    },
    {
      id: 'sea-03',
      title: 'Indian Wedding & Diaspora Bridal Collection',
      slug: 'wedding-season',
      description: 'Pure Katan silk Banarasi bridal sarees, Kundan Meenakari royal choker sets, and handmade groomsmen dupattas.',
      festival_name: 'Wedding Season',
      banner_image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1000&q=80',
      icon: 'heart'
    },
    {
      id: 'sea-04',
      title: 'Daily Puja & Temple Essentials',
      slug: 'puja-essentials',
      description: 'Camphor diffusers, pure temple dhoop cones, copper havan cups, and sacred hand-beaten temple bells for home mandirs.',
      festival_name: 'Daily Puja',
      banner_image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=1000&q=80',
      icon: 'flower'
    }
  ];

  seasonalData.forEach(s => {
    insertSeason.run(s.id, s.title, s.slug, s.description, s.festival_name, s.banner_image, s.icon);
  });

  // 6. Seed Sellers
  const insertSeller = db.prepare(`
    INSERT OR IGNORE INTO sellers (
      id, user_id, name, craft, region, state, rating, verified, verification_status, bio, avatar, phone, email, msme_number
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sellersData = [
    {
      id: 'sel-wb-01',
      user_id: 'usr-seller-01',
      name: 'Kumartuli Mritshilpi Samity',
      craft: 'Traditional Clay Puja Murti & Sholapith',
      region: 'Kumartuli, Kolkata',
      state: 'West Bengal',
      rating: 4.9,
      verified: 1,
      verification_status: 'Verified',
      bio: 'Fifth-generation master sculptors preserving Ganges clay crafting for global Durga Puja committees and diaspora homes.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
      phone: '+91 98310 12345',
      email: 'kumartuli@bharatbazaar.com',
      msme_number: 'UDYAM-WB-10-0019283'
    },
    {
      id: 'sel-wb-02',
      user_id: null,
      name: 'Santiniketan Leather & Kantha Guild',
      craft: 'Embossed Leather & Kantha Embroidery',
      region: 'Santiniketan, Birbhum',
      state: 'West Bengal',
      rating: 4.9,
      verified: 1,
      verification_status: 'Verified',
      bio: 'Artisan self-help cooperative trained in Gurudev Tagore\'s Sriniketan design lineage.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80',
      phone: '+91 94340 77889',
      email: 'santiniketan@bharatbazaar.com',
      msme_number: 'UDYAM-WB-05-0048129'
    },
    {
      id: 'sel-wb-03',
      user_id: 'usr-seller-02',
      name: 'Joynagar Moya Byabosayee Samity',
      craft: 'GI-Certified Joynagar Moya & Date Palm Jaggery',
      region: 'Joynagar, South 24 Parganas',
      state: 'West Bengal',
      rating: 4.8,
      verified: 0,
      verification_status: 'Pending Review',
      bio: 'Authentic manufacturers holding GI registration certificate for Kanakchur Moya and organic Nolen Gur.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
      phone: '+91 98320 67890',
      email: 'joynagar@bharatbazaar.com',
      msme_number: 'UDYAM-WB-18-0099231'
    },
    {
      id: 'sel-wb-04',
      user_id: null,
      name: 'Bishnupur Terracotta & Baluchari Guild',
      craft: 'Malla Terracotta Craft & Royal Baluchari Silks',
      region: 'Bishnupur, Bankura',
      state: 'West Bengal',
      rating: 4.9,
      verified: 1,
      verification_status: 'Verified',
      bio: 'Custodians of the GI Bankura Horse and epic mythological woven silks dating back 400 years.',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80',
      phone: '+91 94341 55667',
      email: 'bishnupur@bharatbazaar.com',
      msme_number: 'UDYAM-WB-03-0012450'
    },
    {
      id: 'sel-01',
      user_id: null,
      name: 'Jaipur Heritage Blue Pottery',
      craft: 'Traditional Quartz Blue Glaze Pottery',
      region: 'Jaipur',
      state: 'Rajasthan',
      rating: 4.9,
      verified: 1,
      verification_status: 'Verified',
      bio: 'Master artisans carrying 4 generations of Persian-origin Jaipur blue pottery tradition.',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
      phone: '+91 94140 12345',
      email: 'jaipurblue@bharatbazaar.com',
      msme_number: 'UDYAM-RJ-12-0056123'
    },
    {
      id: 'sel-02',
      user_id: null,
      name: 'Varanasi Weaver Co-operative',
      craft: 'Pure Zari Banarasi Handloom Silk',
      region: 'Varanasi',
      state: 'Uttar Pradesh',
      rating: 4.9,
      verified: 1,
      verification_status: 'Verified',
      bio: 'Over 120 artisan families preserving authentic Kadwa and Kadhwan weaves with GI certification.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
      phone: '+91 98390 67890',
      email: 'banarasiweavers@bharatbazaar.com',
      msme_number: 'UDYAM-UP-70-0087456'
    }
  ];

  sellersData.forEach(s => {
    insertSeller.run(
      s.id, s.user_id, s.name, s.craft, s.region, s.state, s.rating,
      s.verified, s.verification_status, s.bio, s.avatar, s.phone, s.email, s.msme_number
    );
  });

  // 7. Seed Products (14 rich authentic Indian products)
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, title, category, region_id, price, original_price, weight_grams, artisan_id, seller_name,
      origin, state, description, story, materials, dimensions, care_instructions, festival_tags,
      customs_tariff_code, image, gallery, rating, reviews_count, in_stock, stock_quantity,
      is_featured, is_trending, badge
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const productsData = [
    // Kumartuli, West Bengal
    {
      id: 'prd-wb-01',
      title: 'Kumartuli Handcrafted Clay Durga Pratima & Sholapith Chaalchitra',
      category: 'puja-samagri',
      region_id: 'reg-wb-01',
      price: 3450,
      original_price: 4500,
      weight_grams: 1200,
      artisan_id: 'sel-wb-01',
      seller_name: 'Kumartuli Mritshilpi Samity',
      origin: 'Kumartuli, Kolkata',
      state: 'West Bengal',
      description: 'Sanctified miniature Durga idol hand-sculpted using sacred Ganges clay (Entel mati) with traditional Daker Saaj sholapith crown and arch. Specially cured for safe international postal transit.',
      story: 'Every autumn, the winding river alleys of Kumartuli sculpt sacred murtis for diaspora communities from London to California. Each idol is crafted with non-toxic organic vegetable pigments.',
      materials: 'Purified alluvial Ganges clay, organic hay core, dried sholapith (Aeschynomene aspera), turmeric and chalk tints',
      dimensions: 'Height: 12 inches, Width: 8 inches, Weight: 1.2 kg',
      care_instructions: 'Keep away from moisture and direct water exposure. Wipe gently with dry soft camel-hair brush.',
      festival_tags: JSON.stringify(['durga-puja', 'puja-essentials']),
      customs_tariff_code: 'HS9703.00',
      image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80']),
      rating: 5.0,
      reviews_count: 58,
      in_stock: 1,
      stock_quantity: 15,
      is_featured: 1,
      is_trending: 1,
      badge: 'Kumartuli Heritage'
    },
    // Santiniketan, West Bengal
    {
      id: 'prd-wb-02',
      title: 'Santiniketan Hand-Embossed Leather Artisan Handbag',
      category: 'handicrafts',
      region_id: 'reg-wb-02',
      price: 2600,
      original_price: 3500,
      weight_grams: 650,
      artisan_id: 'sel-wb-02',
      seller_name: 'Santiniketan Leather & Kantha Guild',
      origin: 'Santiniketan',
      state: 'West Bengal',
      description: 'Classic Santiniketan leather bag handcrafted using vegetable-tanned grain sheepskin, painstakingly embossed with traditional floral and paisley stamps, and hand-rubbed with natural dyes.',
      story: 'The Santiniketan leather movement was instituted by Rabindranath Tagore\'s daughter-in-law Pratima Devi to provide dignified livelihood to rural craftswomen in Birbhum.',
      materials: '100% Vegetable-tanned grain leather, natural plant-based dyes, brass zip fittings',
      dimensions: '14 in x 11 in x 4.5 in, Double shoulder drop: 9 in',
      care_instructions: 'Clean with dry microfiber cloth. Condition with natural wax once a year.',
      festival_tags: JSON.stringify(['handicrafts', 'wedding-season']),
      customs_tariff_code: 'HS4202.21',
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80']),
      rating: 4.8,
      reviews_count: 44,
      in_stock: 1,
      stock_quantity: 20,
      is_featured: 1,
      is_trending: 1,
      badge: 'GI Tagged'
    },
    // Joynagar, West Bengal
    {
      id: 'prd-wb-03',
      title: 'GI-Tagged Joynagar Moya & Pure Nolen Gur Vacuum-Seal Pack',
      category: 'regional-food',
      region_id: 'reg-wb-03',
      price: 950,
      original_price: 1300,
      weight_grams: 500,
      artisan_id: 'sel-wb-03',
      seller_name: 'Joynagar Moya Byabosayee Samity',
      origin: 'Joynagar',
      state: 'West Bengal',
      description: 'Authentic GI Joynagar Moya prepared exclusively with popped Kanakchur paddy (Khoi), fragrant Nolen Gur (wild date palm jaggery sap), pure desi ghee, and cardamom. Hermetically nitrogen-flushed for overseas postal delivery.',
      story: 'Holds prestigious Geographical Indication GI Certificate No. 505. Prepared only during the chilly Bengal winter months when date palm trees exude sweet nectar.',
      materials: 'Kanakchur paddy khoi, Date palm Nolen Gur, Cow ghee, Pista, Cashews, Cardamom',
      dimensions: 'Net Weight: 500g (Pack of 10 handcrafted laddoos)',
      care_instructions: 'Store in cool dry place or refrigerate after unsealing. Best consumed within 30 days of vacuum packaging.',
      festival_tags: JSON.stringify(['durga-puja', 'diwali']),
      customs_tariff_code: 'HS1904.10',
      image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=800&q=80']),
      rating: 4.9,
      reviews_count: 73,
      in_stock: 1,
      stock_quantity: 35,
      is_featured: 1,
      is_trending: 1,
      badge: 'GI Registered'
    },
    // Bishnupur, West Bengal
    {
      id: 'prd-wb-04',
      title: 'Bishnupur GI Bankura Terracotta Horse (Pair)',
      category: 'pottery',
      region_id: 'reg-wb-04',
      price: 1650,
      original_price: 2200,
      weight_grams: 950,
      artisan_id: 'sel-wb-04',
      seller_name: 'Bishnupur Terracotta & Baluchari Guild',
      origin: 'Bishnupur, Bankura',
      state: 'West Bengal',
      description: 'The world-famous Bankura terracotta horse figurine with its majestic erect ears, arched neck, and intricately carved terracotta embellishments. Fired in indigenous pit kilns by Kumbhakar artisans.',
      story: 'Originally offered to the village deity Dharmathakur by ancient Malla dynasty subjects, the Bankura horse has become the national emblem of All India Handicrafts.',
      materials: 'Alluvial terracotta red clay, organic river silt, natural wood firing',
      dimensions: 'Height: 10 inches each (Pair of 2 horses)',
      care_instructions: 'Dust with dry brush. Keep away from water immersion.',
      festival_tags: JSON.stringify(['diwali', 'handicrafts']),
      customs_tariff_code: 'HS6913.90',
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80']),
      rating: 4.9,
      reviews_count: 51,
      in_stock: 1,
      stock_quantity: 18,
      is_featured: 1,
      is_trending: 0,
      badge: 'GI Tagged'
    },
    // Bishnupur, West Bengal - Baluchari Saree
    {
      id: 'prd-wb-05',
      title: 'Bishnupur Royal Swarnachari & Baluchari Pure Silk Saree',
      category: 'textiles',
      region_id: 'reg-wb-04',
      price: 10500,
      original_price: 14000,
      weight_grams: 750,
      artisan_id: 'sel-wb-04',
      seller_name: 'Bishnupur Terracotta & Baluchari Guild',
      origin: 'Bishnupur',
      state: 'West Bengal',
      description: 'Epic narrative drape woven with finest mulberry silk and gleaming gold resham zari depicting mythological scenes from the Bhagavad Gita and Shakuntala across the sprawling anchal.',
      story: 'Patronized by Nawab Murshid Quli Khan in the 18th century and later revived in Bishnupur. Takes over 20 days of complex jacquard harness programming by master handloom weavers.',
      materials: '100% Pure Mulberry Silk, Tested Zari Threads',
      dimensions: 'Length: 6.3m (including matching running blouse piece)',
      care_instructions: 'Strictly dry clean only. Store wrapped in pure unbleached cotton.',
      festival_tags: JSON.stringify(['wedding-season', 'durga-puja']),
      customs_tariff_code: 'HS5007.20',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80']),
      rating: 5.0,
      reviews_count: 36,
      in_stock: 1,
      stock_quantity: 8,
      is_featured: 1,
      is_trending: 1,
      badge: 'Heirloom GI Handloom'
    },
    // Jaipur Blue Pottery
    {
      id: 'prd-01',
      title: 'Jaipur Hand-Painted Royal Blue Pottery Vase',
      category: 'pottery',
      region_id: 'reg-rj-01',
      price: 1850,
      original_price: 2400,
      weight_grams: 850,
      artisan_id: 'sel-01',
      seller_name: 'Jaipur Heritage Blue Pottery',
      origin: 'Jaipur',
      state: 'Rajasthan',
      description: 'Authentic Jaipur blue pottery vase handcrafted using Egyptian quartz paste, multani mitti, and natural cobalt oxide for the signature deep blue shade. Fired without clay at low temperature.',
      story: 'Blue pottery was patronized by Maharaja Sawai Ram Singh II in the 19th century. Each vessel is individually brush-painted with floral Mughal motifs.',
      materials: 'Quartz powder, Fuller\'s earth, natural gum, cobalt oxide',
      dimensions: 'Height: 10 inches, Diameter: 5 inches, Weight: 850g',
      care_instructions: 'Wipe with damp cloth. Fragile; handle with care.',
      festival_tags: JSON.stringify(['diwali', 'handicrafts']),
      customs_tariff_code: 'HS6912.00',
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80']),
      rating: 4.9,
      reviews_count: 42,
      in_stock: 1,
      stock_quantity: 18,
      is_featured: 1,
      is_trending: 1,
      badge: 'GI Tagged'
    },
    // Varanasi Katan Silk Saree
    {
      id: 'prd-02',
      title: 'Kashi Pure Katan Silk Handloom Banarasi Saree',
      category: 'textiles',
      region_id: 'reg-up-01',
      price: 8900,
      original_price: 11500,
      weight_grams: 700,
      artisan_id: 'sel-02',
      seller_name: 'Varanasi Weaver Co-operative',
      origin: 'Varanasi',
      state: 'Uttar Pradesh',
      description: 'Timeless Varanasi handloom saree woven in pure mulberry Katan silk with intricate antique gold zari floral Kadwa jaal and grand ceremonial pallu.',
      story: 'Woven on traditional pit-looms in the ancient weavers\' quarters of Madanpura, Varanasi. Two master weavers labor for over 22 days to complete this heirloom drape.',
      materials: '100% Pure Mulberry Silk, Tested Gold Zari (Metallic thread)',
      dimensions: 'Length: 6.3 meters (includes unstitched blouse piece)',
      care_instructions: 'Strictly dry clean only. Wrap in muslin.',
      festival_tags: JSON.stringify(['wedding-season', 'diwali']),
      customs_tariff_code: 'HS5007.20',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80']),
      rating: 5.0,
      reviews_count: 67,
      in_stock: 1,
      stock_quantity: 8,
      is_featured: 1,
      is_trending: 1,
      badge: 'Heirloom Handloom'
    },
    // Brass Peacock Diya
    {
      id: 'prd-07',
      title: 'Moradabad Solid Brass Handcrafted Mayur Diya',
      category: 'puja-samagri',
      region_id: 'reg-up-01',
      price: 1550,
      original_price: 2100,
      weight_grams: 1100,
      artisan_id: 'sel-wb-01',
      seller_name: 'Kumartuli Mritshilpi Samity',
      origin: 'Moradabad',
      state: 'Uttar Pradesh',
      description: 'Graceful peacock-crested single-wick oil lamp cast in solid virgin brass. Beautifully detailed plumage and sturdy ceremonial pedestal base.',
      story: 'Moradabad is celebrated globally as the "Brass City" (Peetal Nagri), hand-engraving sacred brass oil lamps since Mughal times.',
      materials: '100% Solid Brass with protective lacquer seal',
      dimensions: 'Height: 9 inches, Base width: 4 inches, Weight: 1.1 kg',
      care_instructions: 'Clean with pitambari powder or lemon & salt paste for brilliant sparkle.',
      festival_tags: JSON.stringify(['diwali', 'puja-essentials']),
      customs_tariff_code: 'HS7418.10',
      image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80']),
      rating: 4.9,
      reviews_count: 45,
      in_stock: 1,
      stock_quantity: 22,
      is_featured: 1,
      is_trending: 1,
      badge: 'Bestseller'
    },
    // Kundan Jewellery
    {
      id: 'prd-06',
      title: 'Jaipuri Kundan & Meenakari Choker Necklace Set',
      category: 'jewellery',
      region_id: 'reg-rj-01',
      price: 3600,
      original_price: 4800,
      weight_grams: 350,
      artisan_id: 'sel-01',
      seller_name: 'Jaipur Heritage Blue Pottery',
      origin: 'Jaipur',
      state: 'Rajasthan',
      description: 'Exquisite bridal choker set featuring uncut Kundan stones, reverse Meenakari enameling in crimson and emerald, with hand-strung natural pearls.',
      story: 'Originating in royal Mughal ateliers and brought to perfection in Jaipur, Kundan is one of the oldest forms of royal jewellery in India.',
      materials: 'Brass base, 22K Gold plating, faux Kundan glass, enamel, cultured pearls',
      dimensions: 'Adjustable thread drawstring fits all sizes. Earrings: 2.2 inches.',
      care_instructions: 'Store in airtight box away from moisture and perfume sprays.',
      festival_tags: JSON.stringify(['wedding-season', 'diwali']),
      customs_tariff_code: 'HS7117.19',
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80',
      gallery: JSON.stringify(['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80']),
      rating: 4.9,
      reviews_count: 31,
      in_stock: 1,
      stock_quantity: 12,
      is_featured: 1,
      is_trending: 0,
      badge: 'Royal Collection'
    }
  ];

  productsData.forEach(p => {
    insertProduct.run(
      p.id, p.title, p.category, p.region_id, p.price, p.original_price, p.weight_grams,
      p.artisan_id, p.seller_name, p.origin, p.state, p.description, p.story,
      p.materials, p.dimensions, p.care_instructions, p.festival_tags,
      p.customs_tariff_code, p.image, p.gallery, p.rating, p.reviews_count,
      p.in_stock, p.stock_quantity, p.is_featured, p.is_trending, p.badge
    );
  });

  // 8. Seed Pending Seller Verification Application
  const insertVerif = db.prepare(`
    INSERT OR IGNORE INTO seller_verifications (
      id, user_id, business_name, contact_person, email, phone, state, district, city,
      address, seller_type, cluster_name, msme_reg_no, product_categories, description,
      status, reviewer_notes, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-1 day'))
  `);

  insertVerif.run(
    'verif-01',
    'usr-seller-02',
    'Joynagar Moya Byabosayee Samity',
    'Subhash Mandal',
    'newartisan@bharatbazaar.com',
    '+91 98320 67890',
    'West Bengal',
    'South 24 Parganas',
    'Joynagar Majilpur',
    'Station Road, Joynagar Majilpur, West Bengal - 743337',
    'Artisan Cooperative',
    'Joynagar Confection Cluster',
    'UDYAM-WB-18-0099231',
    'regional-food, seasonal-sweets',
    'We are a cooperative of 40 rural sweet artisans holding authentic GI certificate for Joynagar Moa.',
    'Pending Review',
    'Awaiting review by Department of Posts Nodal Officer.'
  );

  // 9. Seed International Postal Export Order & 9-Stage Shipment
  const orderCount = db.prepare('SELECT count(*) as count FROM orders').get().count;
  if (orderCount === 0) {
    const orderId = 'BB-ORD-90214';
    const trackingNumber = 'IP883920194IN';

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, user_id, user_name, user_email, user_phone, delivery_address,
        destination_country, payment_method, payment_status, subtotal, delivery_fee, handling_fee, total,
        total_weight_grams, status, tracking_number, courier, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-3 days'), datetime('now', '-2 hours'))
    `);

    insertOrder.run(
      orderId,
      'usr-demo-01',
      'Priya Sharma',
      'demo@bharatbazaar.com',
      '+1 (408) 555-0192',
      '428 Magnolia Blossom Way, San Jose, CA 95134, USA',
      'United States',
      'International Credit Card (Simulated)',
      'Completed',
      3450,
      1450,
      150,
      5050,
      1200,
      'Shipped',
      trackingNumber,
      'India Post International Speed Post'
    );

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (id, order_id, product_id, title, price, quantity, image, origin, seller_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertOrderItem.run(
      'item-01',
      orderId,
      'prd-wb-01',
      'Kumartuli Handcrafted Clay Durga Pratima & Sholapith Chaalchitra',
      3450,
      1,
      'https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80',
      'Kumartuli, Kolkata',
      'Kumartuli Mritshilpi Samity'
    );

    // Seed Shipment with 9 Stages
    const shipmentId = 'shp-90214';
    const insertShipment = db.prepare(`
      INSERT INTO shipments (
        id, order_id, tracking_number, destination_country, origin_hub, weight_grams,
        postage_charge, handling_charge, total_shipping, current_stage, estimated_days
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertShipment.run(
      shipmentId,
      orderId,
      trackingNumber,
      'United States',
      'Kolkata Foreign Post Office (FPO)',
      1200,
      1450,
      150,
      1600,
      'International Transit',
      '5-8 business days via USPS Postal Exchange'
    );

    const insertEvent = db.prepare(`
      INSERT INTO shipment_events (id, shipment_id, stage, title, description, location, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const shipmentStages = [
      {
        stage: 'Order Placed',
        title: 'Order Booked on BharatBazaar',
        desc: 'Export consignment manifest generated and notified to artisan cooperative.',
        loc: 'BharatBazaar Portal, Kolkata Hub',
        time: "datetime('now', '-3 days')"
      },
      {
        stage: 'Seller Confirmation',
        title: 'Artisan Verified & Acknowledged',
        desc: 'Master sculptor verified item integrity and dimensional requirements.',
        loc: 'Kumartuli Mritshilpi Workshop, Kolkata',
        time: "datetime('now', '-2 days', '-18 hours')"
      },
      {
        stage: 'Product Packed',
        title: 'Export-Grade Packaging Applied',
        desc: 'Triple-cushioned thermocol shock absorption and moisture barrier sealed.',
        loc: 'Kumartuli Packing Depot, Kolkata',
        time: "datetime('now', '-2 days', '-8 hours')"
      },
      {
        stage: 'Ready for Postal Dispatch',
        title: 'Handed to India Post Dak Ghar',
        desc: 'Postal barcode scanned and bagged for transfer to International Air Mail Hub.',
        loc: 'Beadon Street Sub Post Office, Kolkata - 700006',
        time: "datetime('now', '-1 day', '-14 hours')"
      },
      {
        stage: 'Dispatched from India',
        title: 'Cleared Kolkata Foreign Post Office (FPO)',
        desc: 'Export customs documentation processed. Bagged for outbound air flight.',
        loc: 'NSCBI International Air Mail Transit, Kolkata FPO',
        time: "datetime('now', '-1 day', '-2 hours')"
      },
      {
        stage: 'International Transit',
        title: 'In International Postal Flight',
        desc: 'Dispatched on bilateral postal carrier route toward San Francisco ISC (USPS).',
        loc: 'International Air Corridor (India → USA)',
        time: "datetime('now', '-4 hours')"
      }
    ];

    shipmentStages.forEach((ev, idx) => {
      db.prepare(`
        INSERT INTO shipment_events (id, shipment_id, stage, title, description, location, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ${ev.time})
      `).run(`ev-${idx + 1}`, shipmentId, ev.stage, ev.title, ev.desc, ev.loc);
    });
  }

  // 10. Seed Reviews
  const reviewCount = db.prepare('SELECT count(*) as count FROM reviews').get().count;
  if (reviewCount === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (id, product_id, user_id, user_name, rating, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now', '-5 days'))
    `);

    insertReview.run(
      'rev-01',
      'prd-wb-01',
      'usr-demo-01',
      'Priya Sharma',
      5,
      'The Kumartuli Durga idol arrived in California in immaculate condition! Packed with incredible care by India Post. Staying connected with our Kolkata roots means everything.'
    );

    insertReview.run(
      'rev-02',
      'prd-wb-03',
      'usr-demo-01',
      'Priya Sharma',
      5,
      'Authentic winter Joynagar Moa in the USA! Unbelievable aroma of Nolen Gur. Brings back childhood memories of winter in Bengal.'
    );
  }

  // 11. Seed Buyer Segments (Analytics for Evaluator / Admin)
  const segmentCount = db.prepare('SELECT count(*) as count FROM buyer_segments').get().count;
  if (segmentCount === 0) {
    const insertSegment = db.prepare(`
      INSERT INTO buyer_segments (
        id, name, description, diaspora_countries, top_categories, top_regions, sample_patron_count, growth_trend
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const segments = [
      {
        id: 'seg-01',
        name: 'Festive & Puja Diaspora Connoisseurs',
        description: 'Diaspora families seeking authentic puja murtis, temple samagri, and brass lamps for major festivals (Durga Puja, Diwali, Navratri).',
        diaspora_countries: 'USA, UK, Canada, Australia',
        top_categories: 'Puja Samagri, Terracotta & Brass',
        top_regions: 'Kumartuli, Bishnupur, Moradabad',
        sample_patron_count: 1420,
        growth_trend: '+38% YoY during Aug-Nov'
      },
      {
        id: 'seg-02',
        name: 'Regional Heritage Sweets & Foods Segment',
        description: 'Expatriates seeking authentic regional Indian GI foods and sweets unavailable in general overseas ethnic grocery stores.',
        diaspora_countries: 'UAE, Singapore, United States, Canada',
        top_categories: 'Regional Food & Sweets',
        top_regions: 'Joynagar, Darjeeling, Bikaner',
        sample_patron_count: 980,
        growth_trend: '+45% YoY winter spike'
      },
      {
        id: 'seg-03',
        name: 'Heritage Handloom & Wedding Troussier',
        description: 'Global Indian brides, bridesmaids, and formal attire patrons seeking GI certified Banarasi, Baluchari, and Kantha drapes.',
        diaspora_countries: 'USA, UK, Canada, Germany',
        top_categories: 'Textiles & Sarees, Jewellery',
        top_regions: 'Varanasi, Bishnupur, Jaipur, Santiniketan',
        sample_patron_count: 2150,
        growth_trend: '+29% YoY wedding season'
      },
      {
        id: 'seg-04',
        name: 'Ethical Craft & Home Decor Collectors',
        description: 'Patrons supporting traditional tribal craft, lost-wax metalwork, and eco-friendly home furnishings.',
        diaspora_countries: 'Germany, Australia, Singapore, USA',
        top_categories: 'Handicrafts, Pottery, Home Decor',
        top_regions: 'Santiniketan, Bastar, Channapatna',
        sample_patron_count: 810,
        growth_trend: '+22% steady'
      }
    ];

    segments.forEach(s => {
      insertSegment.run(
        s.id, s.name, s.description, s.diaspora_countries, s.top_categories, s.top_regions,
        s.sample_patron_count, s.growth_trend
      );
    });
  }

  // 12. Seed Conversation and Messages
  const convCount = db.prepare('SELECT count(*) as count FROM conversations').get().count;
  if (convCount === 0) {
    const insertConv = db.prepare(`
      INSERT INTO conversations (id, user_id, seller_id, seller_name, seller_avatar, product_id, product_title, last_message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const convId = 'cnv-01';
    insertConv.run(
      convId,
      'usr-demo-01',
      'sel-wb-01',
      'Kumartuli Mritshilpi Samity',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
      'prd-wb-01',
      'Kumartuli Handcrafted Clay Durga Pratima',
      'Namaste Priya ji! The Durga Pratima is packed in thermocol shock casing for international air mail dispatch.'
    );

    const insertMsg = db.prepare(`
      INSERT INTO messages (id, conversation_id, sender_id, sender_name, text, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertMsg.run(
      'msg-01',
      convId,
      'usr-demo-01',
      'Priya Sharma',
      'Namaste! We are placing an order from California for our local community Durga Puja. Can you please confirm protective packing for international transit?',
      'sent',
      new Date(Date.now() - 3600000 * 48).toISOString()
    );

    insertMsg.run(
      'msg-02',
      convId,
      'sel-wb-01',
      'Kumartuli Mritshilpi Samity',
      'Namaste Priya ji! Absolutely. We use triple-layer foam cushioning and moisture barrier casing certified for India Post international EMS transit.',
      'sent',
      new Date(Date.now() - 3600000 * 24).toISOString()
    );

    insertMsg.run(
      'msg-03',
      convId,
      'sel-wb-01',
      'Kumartuli Mritshilpi Samity',
      'Your consignment has been handed to Kolkata Foreign Post Office (FPO). Tracking number: IP883920194IN.',
      'sent',
      new Date(Date.now() - 3600000 * 4).toISOString()
    );
  }
}

module.exports = {
  db,
  initializeDatabase
};
