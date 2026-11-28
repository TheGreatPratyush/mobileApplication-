const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '../../bharatbazaar.sqlite');
const db = new Database(dbPath);

// Enable foreign keys and WAL mode for better concurrency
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
      role TEXT DEFAULT 'buyer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sellers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      craft TEXT NOT NULL,
      region TEXT NOT NULL,
      rating REAL DEFAULT 4.8,
      verified INTEGER DEFAULT 1,
      bio TEXT,
      avatar TEXT,
      phone TEXT,
      email TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      icon TEXT,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      artisan_id TEXT,
      seller_name TEXT NOT NULL,
      origin TEXT NOT NULL,
      state TEXT NOT NULL,
      description TEXT NOT NULL,
      story TEXT,
      materials TEXT,
      dimensions TEXT,
      care_instructions TEXT,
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
      FOREIGN KEY (artisan_id) REFERENCES sellers(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      user_phone TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT DEFAULT 'Completed',
      subtotal REAL NOT NULL,
      delivery_fee REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      tracking_number TEXT,
      courier TEXT DEFAULT 'India Post Speed Post',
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
  `);

  seedInitialData();
}

function seedInitialData() {
  const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
  if (userCount === 0) {
    // 1. Seed Demo User
    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password, phone, address, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      'usr-demo-01',
      'Priya Sharma',
      'demo@bharatbazaar.com',
      'password123',
      '+91 98765 43210',
      'B-402, Lotus Residency, 12th Main Road, Indiranagar, Bengaluru, Karnataka - 560038',
      'buyer'
    );
  }

  const sellerCount = db.prepare('SELECT count(*) as count FROM sellers').get().count;
  if (sellerCount === 0) {
    const insertSeller = db.prepare(`
      INSERT INTO sellers (id, name, craft, region, rating, verified, bio, avatar, phone, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const sellers = [
      {
        id: 'sel-01',
        name: 'Jaipur Heritage Blue Pottery',
        craft: 'Traditional Quartz Blue Glaze Pottery',
        region: 'Jaipur, Rajasthan',
        rating: 4.9,
        verified: 1,
        bio: 'Master artisans carrying 4 generations of Persian-origin Jaipur blue pottery tradition.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
        phone: '+91 94140 12345',
        email: 'jaipurblue@bharatbazaar.com'
      },
      {
        id: 'sel-02',
        name: 'Varanasi Weaver Co-operative',
        craft: 'Pure Zari Banarasi Handloom Silk',
        region: 'Varanasi, Uttar Pradesh',
        rating: 4.9,
        verified: 1,
        bio: 'Over 120 artisan families preserving authentic Kadwa and Kadhwan weaves with GI certification.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
        phone: '+91 98390 67890',
        email: 'banarasiweavers@bharatbazaar.com'
      },
      {
        id: 'sel-03',
        name: 'Bastar Tribal Dhokra Guild',
        craft: 'Lost-Wax Bell Metal Casting',
        region: 'Bastar, Chhattisgarh',
        rating: 4.8,
        verified: 1,
        bio: 'Ancient 4,000-year-old metallurgical technique practicing tribal artisan collective.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
        phone: '+91 97520 11223',
        email: 'bastardhokra@bharatbazaar.com'
      },
      {
        id: 'sel-04',
        name: 'Kutch Artisans Collective',
        craft: 'Ahir & Rabari Hand Embroidery & Mirror Work',
        region: 'Bhuj, Gujarat',
        rating: 4.9,
        verified: 1,
        bio: 'Women-led rural self-help collective creating timeless mirror needlecrafts.',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80',
        phone: '+91 94280 44556',
        email: 'kutchcraft@bharatbazaar.com'
      },
      {
        id: 'sel-05',
        name: 'Channapatna Wooden Toys Guild',
        craft: 'Natural Lacquer turned Ivory Wood',
        region: 'Channapatna, Karnataka',
        rating: 4.7,
        verified: 1,
        bio: 'Eco-friendly traditional wooden craft using non-toxic vegetable dyes.',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80',
        phone: '+91 98860 99887',
        email: 'channapatna@bharatbazaar.com'
      }
    ];

    sellers.forEach(s => {
      insertSeller.run(s.id, s.name, s.craft, s.region, s.rating, s.verified, s.bio, s.avatar, s.phone, s.email);
    });
  }

  const catCount = db.prepare('SELECT count(*) as count FROM categories').get().count;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, name, slug, description, icon, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const categories = [
      {
        id: 'cat-01',
        name: 'Handicrafts',
        slug: 'handicrafts',
        description: 'Exquisite handcrafted decor, metal art & woodwork',
        icon: 'color-palette-outline',
        image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=600&q=80'
      },
      {
        id: 'cat-02',
        name: 'Textiles',
        slug: 'textiles',
        description: 'Authentic Indian handlooms, weaves & shawls',
        icon: 'shirt-outline',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
      },
      {
        id: 'cat-03',
        name: 'Pottery',
        slug: 'pottery',
        description: 'Blue pottery, terracotta & glazed earthen art',
        icon: 'flower-outline',
        image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80'
      },
      {
        id: 'cat-04',
        name: 'Jewellery',
        slug: 'jewellery',
        description: 'Kundan, Meenakari & tribal brass jewellery',
        icon: 'diamond-outline',
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80'
      },
      {
        id: 'cat-05',
        name: 'Home Decor',
        slug: 'home-decor',
        description: 'Lamps, wall hangings & traditional brass bells',
        icon: 'home-outline',
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80'
      },
      {
        id: 'cat-06',
        name: 'Regional Specialities',
        slug: 'regional',
        description: 'GI tagged heritage creations from across India',
        icon: 'star-outline',
        image: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600&q=80'
      }
    ];

    categories.forEach(c => {
      insertCat.run(c.id, c.name, c.slug, c.description, c.icon, c.image);
    });
  }

  const prodCount = db.prepare('SELECT count(*) as count FROM products').get().count;
  if (prodCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        id, title, category, price, original_price, artisan_id, seller_name,
        origin, state, description, story, materials, dimensions, care_instructions,
        image, gallery, rating, reviews_count, in_stock, stock_quantity,
        is_featured, is_trending, badge
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      {
        id: 'prd-01',
        title: 'Jaipur Hand-Painted Royal Blue Pottery Vase',
        category: 'pottery',
        price: 1850,
        original_price: 2400,
        artisan_id: 'sel-01',
        seller_name: 'Jaipur Heritage Blue Pottery',
        origin: 'Jaipur',
        state: 'Rajasthan',
        description: 'Authentic Jaipur blue pottery vase handcrafted using Egyptian clay paste, quartz powder, and natural cobalt oxide for the signature deep blue shade. Fired at low temperature without traditional clay.',
        story: 'Blue pottery was introduced to Jaipur in the early 19th century under Maharaja Sawai Ram Singh II. Each piece takes 15 days of patient molding, sun-drying, and delicate hand painting.',
        materials: 'Quartz powder, Fuller\'s earth (Multani Mitti), natural gum, cobalt oxide',
        dimensions: 'Height: 10 inches, Diameter: 5 inches, Weight: 780g',
        care_instructions: 'Clean with dry or damp soft cloth. Fragile; avoid hard impacts and direct extreme heat.',
        image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
          'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&q=80'
        ]),
        rating: 4.9,
        reviews_count: 42,
        in_stock: 1,
        stock_quantity: 18,
        is_featured: 1,
        is_trending: 1,
        badge: 'GI Tagged'
      },
      {
        id: 'prd-02',
        title: 'Kashi Pure Katan Silk Handloom Banarasi Saree',
        category: 'textiles',
        price: 8900,
        original_price: 11500,
        artisan_id: 'sel-02',
        seller_name: 'Varanasi Weaver Co-operative',
        origin: 'Varanasi',
        state: 'Uttar Pradesh',
        description: 'Timeless Varanasi handloom saree woven in pure mulberry Katan silk with intricate antique gold zari floral Kadwa jaal and grand pallu.',
        story: 'Woven on traditional pit-looms in the ancient lanes of Madanpura, Varanasi. It takes two master weavers nearly 20 to 25 days to complete this heirloom drape.',
        materials: '100% Pure Mulberry Silk, Tested Gold Zari (Metallic thread)',
        dimensions: 'Length: 6.3 meters (includes 80cm unstitched blouse piece)',
        care_instructions: 'Strictly dry clean only. Store wrapped in pure muslin cloth.',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
          'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&q=80'
        ]),
        rating: 5.0,
        reviews_count: 67,
        in_stock: 1,
        stock_quantity: 8,
        is_featured: 1,
        is_trending: 1,
        badge: 'Heirloom Handloom'
      },
      {
        id: 'prd-03',
        title: 'Bastar Lost-Wax Cast Dhokra Tribal Musician Figurine',
        category: 'handicrafts',
        price: 2450,
        original_price: 3200,
        artisan_id: 'sel-03',
        seller_name: 'Bastar Tribal Dhokra Guild',
        origin: 'Kondagaon, Bastar',
        state: 'Chhattisgarh',
        description: 'Authentic lost-wax non-ferrous metal casting representing a tribal drummer. Every Dhokra artifact is unique because each wax mold is melted away during casting.',
        story: 'The lost-wax casting technique used by the Ghadwa tribal community of Bastar traces back over 4,000 years to the iconic Dancing Girl of Mohenjo-daro.',
        materials: 'Recycled brass and bronze bell metal, beeswax core',
        dimensions: 'Height: 8.5 inches, Width: 4.2 inches, Weight: 950g',
        care_instructions: 'Wipe with a soft dry cloth. Apply brass polish once a year if antique patina is not preferred.',
        image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80'
        ]),
        rating: 4.8,
        reviews_count: 29,
        in_stock: 1,
        stock_quantity: 14,
        is_featured: 1,
        is_trending: 0,
        badge: 'Craft Heritage'
      },
      {
        id: 'prd-04',
        title: 'Kutch Hand-Embroidered Toran & Wall Hanging',
        category: 'home-decor',
        price: 1950,
        original_price: 2600,
        artisan_id: 'sel-04',
        seller_name: 'Kutch Artisans Collective',
        origin: 'Bhuj',
        state: 'Gujarat',
        description: 'Vibrant entryway doorway arch (Toran) featuring traditional Rabari mirror work (Abhla), chain stitch embroidery, and hand-braided cotton tassels.',
        story: 'Created by skilled women artisans sitting in rural desert hamlets of Kutch. Torans are traditionally hung at the home entrance to invite good luck and prosperity.',
        materials: 'Cotton base fabric, silk threads, authentic glass mirrors',
        dimensions: 'Width: 38 inches, Drop: 14 inches',
        care_instructions: 'Gentle spot clean only with damp sponge. Do not machine wash.',
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80'
        ]),
        rating: 4.7,
        reviews_count: 38,
        in_stock: 1,
        stock_quantity: 20,
        is_featured: 0,
        is_trending: 1,
        badge: 'Artisan Crafted'
      },
      {
        id: 'prd-05',
        title: 'Channapatna Eco-Friendly Lacquer Wooden Rocking Horse',
        category: 'handicrafts',
        price: 1250,
        original_price: 1600,
        artisan_id: 'sel-05',
        seller_name: 'Channapatna Wooden Toys Guild',
        origin: 'Channapatna',
        state: 'Karnataka',
        description: 'Safe, smooth wooden figurine hand-turned on wood lathes using ivory wood (Hale mara) and colored exclusively with organic vegetable dyes extracted from turmeric and indigo.',
        story: 'Tippu Sultan invited Persian craftsmen in the 18th century to train local artisans in lacquer work. Channapatna is affectionately called "Gombegala Ooru" (Toy Town).',
        materials: 'Ivory Wood (Wrightia Tinctoria), Natural shellac lacquer, turmeric/indigo tints',
        dimensions: 'Length: 7.5 inches, Height: 6 inches, Weight: 380g',
        care_instructions: 'Keep away from standing water. Polish with a drop of coconut oil to revive natural shine.',
        image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80'
        ]),
        rating: 4.8,
        reviews_count: 51,
        in_stock: 1,
        stock_quantity: 30,
        is_featured: 0,
        is_trending: 1,
        badge: '100% Non-Toxic'
      },
      {
        id: 'prd-06',
        title: 'Jaipuri Kundan & Meenakari Choker Necklace Set',
        category: 'jewellery',
        price: 3600,
        original_price: 4800,
        artisan_id: 'sel-01',
        seller_name: 'Jaipur Heritage Blue Pottery',
        origin: 'Jaipur',
        state: 'Rajasthan',
        description: 'Exquisite bridal choker set featuring uncut Kundan stones, reverse Meenakari enameling in crimson and emerald, with hand-strung natural freshwater pearls.',
        story: 'Originating in royal Mughal ateliers and brought to perfection in Jaipur, Kundan is one of the oldest forms of jewellery made and worn in India.',
        materials: 'Brass base, 22K Gold electroplating, faux Kundan glass stones, enamel, cultured pearls',
        dimensions: 'Adjustable thread drawstring fits all neck sizes. Matching earrings: 2.2 inches.',
        care_instructions: 'Store in airtight box away from perfumes, sprays, and water.',
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80'
        ]),
        rating: 4.9,
        reviews_count: 31,
        in_stock: 1,
        stock_quantity: 12,
        is_featured: 1,
        is_trending: 0,
        badge: 'Royal Collection'
      },
      {
        id: 'prd-07',
        title: 'Moradabad Solid Brass Handcrafted Mayur Diya',
        category: 'home-decor',
        price: 1550,
        original_price: 2100,
        artisan_id: 'sel-03',
        seller_name: 'Bastar Tribal Dhokra Guild',
        origin: 'Moradabad',
        state: 'Uttar Pradesh',
        description: 'Graceful peacock-crested single-wick oil lamp cast in solid virgin brass. Beautifully detailed feathers and sturdy decorative pedestal base.',
        story: 'Moradabad, renowned globally as the "Brass City" (Peetal Nagri), has been celebrated for hand-engraved brass wares since the early 17th century.',
        materials: '100% Solid Brass with protective lacquer seal',
        dimensions: 'Height: 9 inches, Base width: 4 inches, Weight: 1.1 kg',
        care_instructions: 'Wash with pitambari powder or lemon & salt paste for brilliant sparkle.',
        image: 'https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1606744888344-493238955de0?w=800&q=80'
        ]),
        rating: 4.9,
        reviews_count: 45,
        in_stock: 1,
        stock_quantity: 22,
        is_featured: 1,
        is_trending: 1,
        badge: 'Bestseller'
      },
      {
        id: 'prd-08',
        title: 'Kashmir Sozni Hand-Embroidered Pure Pashmina Shawl',
        category: 'regional',
        price: 12500,
        original_price: 16000,
        artisan_id: 'sel-02',
        seller_name: 'Varanasi Weaver Co-operative',
        origin: 'Srinagar',
        state: 'Jammu & Kashmir',
        description: 'Feather-light authentic Pashmina hand-spun from mountain Capra Hircus goat fleece and embroidered with traditional Sozni needlework paisley motifs.',
        story: 'Only wool sheared from the underbelly of Himalayan goats living above 14,000 feet qualifies as genuine Pashmina. It takes over 3 months of needle precision.',
        materials: '100% Pure Ladakhi Pashmina Cashmere wool',
        dimensions: 'Size: 200 cm x 100 cm (Full shawl)',
        care_instructions: 'Professional cashmere dry clean only. Store with cedar balls.',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800&q=80',
        gallery: JSON.stringify([
          'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800&q=80'
        ]),
        rating: 5.0,
        reviews_count: 19,
        in_stock: 1,
        stock_quantity: 5,
        is_featured: 1,
        is_trending: 0,
        badge: 'GI Tagged'
      }
    ];

    products.forEach(p => {
      insertProduct.run(
        p.id, p.title, p.category, p.price, p.original_price, p.artisan_id, p.seller_name,
        p.origin, p.state, p.description, p.story, p.materials, p.dimensions, p.care_instructions,
        p.image, p.gallery, p.rating, p.reviews_count, p.in_stock, p.stock_quantity,
        p.is_featured, p.is_trending, p.badge
      );
    });
  }

  // Seed sample order for demo user if none
  const orderCount = db.prepare('SELECT count(*) as count FROM orders').get().count;
  if (orderCount === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, user_id, user_name, user_email, user_phone, delivery_address,
        payment_method, payment_status, subtotal, delivery_fee, total,
        status, tracking_number, courier, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 days'), datetime('now', '-4 hours'))
    `);

    const orderId = 'BB-ORD-90214';
    insertOrder.run(
      orderId,
      'usr-demo-01',
      'Priya Sharma',
      'demo@bharatbazaar.com',
      '+91 98765 43210',
      'B-402, Lotus Residency, 12th Main Road, Indiranagar, Bengaluru, Karnataka - 560038',
      'UPI (Google Pay)',
      'Completed',
      1850,
      120,
      1970,
      'Shipped',
      'IP883920194IN',
      'India Post Speed Post'
    );

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (id, order_id, product_id, title, price, quantity, image, origin, seller_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertOrderItem.run(
      'item-01',
      orderId,
      'prd-01',
      'Jaipur Hand-Painted Royal Blue Pottery Vase',
      1850,
      1,
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
      'Jaipur, Rajasthan',
      'Jaipur Heritage Blue Pottery'
    );
  }

  // Seed conversation and messages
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
      'sel-01',
      'Jaipur Heritage Blue Pottery',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
      'prd-01',
      'Jaipur Hand-Painted Royal Blue Pottery Vase',
      'Namaste Priya ji! Your pottery vase is securely packed in triple bubble-cushioning and handed to India Post.'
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
      'Namaste! Could you please ensure extra protective packaging for the vase? It is being shipped to Bengaluru.',
      'sent',
      new Date(Date.now() - 3600000 * 24).toISOString()
    );

    insertMsg.run(
      'msg-02',
      convId,
      'sel-01',
      'Jaipur Heritage Blue Pottery',
      'Namaste Priya ji! Absolutely, we use custom thermocol moldings and triple bubble-wrap. It will reach safely!',
      'sent',
      new Date(Date.now() - 3600000 * 12).toISOString()
    );

    insertMsg.run(
      'msg-03',
      convId,
      'sel-01',
      'Jaipur Heritage Blue Pottery',
      'Your pottery vase is securely packed and handed to India Post Speed Post. Tracking: IP883920194IN.',
      'sent',
      new Date(Date.now() - 3600000 * 4).toISOString()
    );
  }
}

module.exports = {
  db,
  initializeDatabase
};
