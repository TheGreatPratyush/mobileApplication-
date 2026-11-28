const assert = require('assert');
const app = require('./src/app');
const { initializeDatabase, db } = require('./src/database/db');
const http = require('http');

let server;
const PORT = 5002;
const BASE = `http://localhost:${PORT}/api`;

async function request(endpoint, options = {}) {
  const url = `${BASE}${endpoint}`;
  const { headers, ...restOptions } = options;
  const res = await fetch(url, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting BharatBazaar End-to-End Test Suite...\n');

  try {
    initializeDatabase();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✓ Test server running on port ${PORT}`);

    // 1. Health check
    const health = await request('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    console.log('✓ Health check passed');

    // 2. Auth - Login demo user
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@bharatbazaar.com', password: 'password123' }),
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.data.user.email, 'demo@bharatbazaar.com');
    const token = loginRes.data.token;
    console.log('✓ Demo login verified:', loginRes.data.user.name);

    // 3. Auth - Register new user
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Artisan Buyer',
        email: `buyer_${Date.now()}@example.com`,
        password: 'password123',
        phone: '+91 99999 88888',
        address: 'MG Road, Kochi, Kerala',
      }),
    });
    assert.strictEqual(regRes.status, 201);
    assert.strictEqual(regRes.data.success, true);
    console.log('✓ User registration verified');

    // 4. Products - Categories
    const catRes = await request('/categories');
    assert.strictEqual(catRes.status, 200);
    assert(catRes.data.categories.length >= 6);
    console.log(`✓ Categories verified (${catRes.data.categories.length} categories found)`);

    // 5. Products - List & Filters
    const prodRes = await request('/products');
    assert.strictEqual(prodRes.status, 200);
    assert(prodRes.data.products.length >= 8);
    console.log(`✓ Products fetch verified (${prodRes.data.products.length} seeded products)`);

    // Filter by category
    const filterCatRes = await request('/products?category=pottery');
    assert.strictEqual(filterCatRes.status, 200);
    assert(filterCatRes.data.products.every(p => p.category === 'pottery'));
    console.log('✓ Category filter verified (pottery)');

    // Search query
    const searchRes = await request('/products?search=saree');
    assert.strictEqual(searchRes.status, 200);
    assert(searchRes.data.products.length > 0);
    console.log('✓ Search query verified (found Banarasi saree)');

    // 6. Product Detail
    const sampleId = prodRes.data.products[0].id;
    const detailRes = await request(`/products/${sampleId}`);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.data.product.id, sampleId);
    assert(detailRes.data.product.seller !== null);
    console.log('✓ Product detail & seller relation verified:', detailRes.data.product.title);

    // 7. Seller Upload - Create Product
    const newProdRes = await request('/products', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Bhubaneswar Silver Filigree (Tarakasi) Brooch',
        category: 'jewellery',
        price: 2100,
        original_price: 2800,
        origin: 'Cuttack',
        state: 'Odisha',
        description: 'Exquisite 500-year-old silver filigree craft made with delicate silver wires.',
        materials: '92.5 Sterling Silver',
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80',
        seller_name: 'Cuttack Silver Guild',
      }),
    });
    assert.strictEqual(newProdRes.status, 201);
    assert.strictEqual(newProdRes.data.product.category, 'jewellery');
    console.log('✓ Seller upload (product creation) verified');

    // 8. Orders - Create Order (Checkout)
    const orderRes = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        items: [
          {
            product_id: sampleId,
            title: detailRes.data.product.title,
            price: detailRes.data.product.price,
            quantity: 2,
            image: detailRes.data.product.image,
            origin: detailRes.data.product.origin,
            seller_name: detailRes.data.product.seller_name,
          },
        ],
        delivery_address: 'B-402, Lotus Residency, Indiranagar, Bengaluru - 560038',
        payment_method: 'UPI (Google Pay)',
        user_name: 'Priya Sharma',
        user_email: 'demo@bharatbazaar.com',
        user_phone: '+91 98765 43210',
        subtotal: detailRes.data.product.price * 2,
        delivery_fee: 0,
        total: detailRes.data.product.price * 2,
      }),
    });
    assert.strictEqual(orderRes.status, 201);
    const createdOrderId = orderRes.data.order.id;
    assert(createdOrderId.startsWith('BB-ORD-'));
    assert(orderRes.data.order.tracking_number.startsWith('IP'));
    console.log(`✓ Order creation verified (ID: ${createdOrderId}, Speed Post: ${orderRes.data.order.tracking_number})`);

    // 9. Orders - Lifecycle Progression: Confirmed -> Processing -> Shipped -> Delivered
    const statuses = ['Processing', 'Shipped', 'Delivered'];
    for (const st of statuses) {
      const updateRes = await request(`/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: st }),
      });
      assert.strictEqual(updateRes.status, 200);
      assert.strictEqual(updateRes.data.order.status, st);
    }
    console.log('✓ Order lifecycle transitions verified (Processing -> Shipped -> Delivered)');

    // 10. Chat - Conversations & Messages
    const convRes = await request('/conversations', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(convRes.status, 200);
    assert(convRes.data.conversations.length > 0);
    const convId = convRes.data.conversations[0].id;
    console.log(`✓ Conversations list verified (ID: ${convId})`);

    // Send Message
    const msgRes = await request(`/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        text: 'Namaste! Please include GI tag authentication certificate.',
        sender_name: 'Priya Sharma',
      }),
    });
    assert.strictEqual(msgRes.status, 201);
    assert.strictEqual(msgRes.data.message.status, 'sent');
    console.log('✓ Chat message dispatch verified');

    console.log('\n=============================================');
    console.log('🎉 ALL 10 TEST SUITES PASSED CLEANLY (100%)');
    console.log('=============================================\n');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  } finally {
    if (server) {
      server.close();
    }
  }
}

runTests();
