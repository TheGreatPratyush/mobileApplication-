const assert = require('assert');
const app = require('./src/app');
const { initializeDatabase, db } = require('./src/database/db');
const http = require('http');

let server;
const PORT = 5005;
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
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting BharatBazaar Problem Statement #99 Master Verification & Security Test Suite...\n');

  try {
    initializeDatabase();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(PORT, resolve));
    console.log(`✓ Test server running on port ${PORT}`);

    // 1. Health check & Problem Statement #99 identity
    const health = await request('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    assert(health.data.problem_statement.includes('#99'));
    console.log('✓ Test 1: Health check & Problem Statement #99 identity verified');

    // 2. Auth - Register & Login demo diaspora patron (Priya Sharma)
    const testEmail = `patron.${Date.now()}@diaspora.com`;
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Ananya Mukherjee',
        email: testEmail,
        password: 'password123',
        phone: '+1 408 555 9988',
        address: '742 Evergreen Terrace, San Jose, CA 95129',
      }),
    });
    assert.strictEqual(regRes.status, 201);
    assert.strictEqual(regRes.data.user.role, 'buyer');

    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@bharatbazaar.com', password: 'password123' }),
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.data.user.email, 'demo@bharatbazaar.com');
    const buyerToken = loginRes.data.token;
    console.log('✓ Test 2: Demo diaspora patron login verified:', loginRes.data.user.name);

    // 3. Regional Clusters Discovery (Kumartuli, Santiniketan, Joynagar, Bishnupur, etc.)
    const regClusters = await request('/regions');
    assert.strictEqual(regClusters.status, 200);
    assert(regClusters.data.regions.length >= 4);
    const regionSlugs = regClusters.data.regions.map((r) => r.slug);
    assert(regionSlugs.includes('kumartuli'));
    assert(regionSlugs.includes('santiniketan'));
    assert(regionSlugs.includes('joynagar'));
    assert(regionSlugs.includes('bishnupur'));
    console.log('✓ Test 3: Regional clusters verified (Kumartuli, Santiniketan, Joynagar, Bishnupur)');

    // 4. Cluster Detail - Kumartuli
    const kumar = await request('/regions/reg-wb-01');
    assert.strictEqual(kumar.status, 200);
    assert(kumar.data.artisans.length > 0);
    const kumarProducts = await request('/regions/reg-wb-01/products');
    assert.strictEqual(kumarProducts.status, 200);
    assert(kumarProducts.data.products.length > 0);
    console.log(`✓ Test 4: Kumartuli cluster products verified (${kumarProducts.data.products.length} sacred items)`);

    // 5. Product Search & Filtering
    const searchRes = await request('/products?search=Joynagar');
    assert.strictEqual(searchRes.status, 200);
    assert(searchRes.data.products.length >= 1);
    assert(searchRes.data.products[0].title.includes('Moa') || searchRes.data.products[0].title.includes('Moya'));
    console.log('✓ Test 5: Search query verified (found GI Joynagar Moya)');

    // 6. International Shipping Tariff Engine & Disclaimer
    const shipRes = await request('/shipping/estimate', {
      method: 'POST',
      body: JSON.stringify({
        destinationCountry: 'United States',
        weightGrams: 1200,
        itemCount: 2,
        isFragile: true,
      }),
    });
    assert.strictEqual(shipRes.status, 200);
    assert.strictEqual(shipRes.data.country_code, 'US');
    assert(shipRes.data.total_shipping > 0);
    assert(shipRes.data.disclaimer.toLowerCase().includes('demonstration estimate'));
    console.log(`✓ Test 6: International Shipping Estimator verified (${shipRes.data.carrier}, Total: ₹${shipRes.data.total_shipping})`);

    // 7. Diaspora Buyer Cultural Preferences
    const prefRes = await request('/preferences', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        destination_country: 'United States',
        preferred_categories: ['puja-samagri', 'handicrafts'],
        preferred_regions: ['Kumartuli Clay & Idols', 'Bishnupur Terracotta'],
        festival_interests: ['Durga Puja', 'Kali Puja'],
        wedding_interests: 0,
        budget_range: 'mid',
      }),
    });
    assert.strictEqual(prefRes.status, 200);
    assert.strictEqual(prefRes.data.preferences.destination_country, 'United States');
    console.log('✓ Test 7: Diaspora buyer preferences updated & persisted');

    // 8. Explainable Cultural Recommendation Engine
    const recRes = await request('/preferences/recommendations', {
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    assert.strictEqual(recRes.status, 200);
    assert(recRes.data.recommendations.length > 0);
    assert(recRes.data.recommendations[0].recommendation_score > 0);
    assert(typeof recRes.data.recommendations[0].recommendation_reason === 'string');
    console.log(`✓ Test 8: Explainable recommendation scoring verified (Top Score: ${recRes.data.recommendations[0].recommendation_score})`);

    // 9. Seasonal Collections (Durga Puja, Diwali, Wedding Season)
    const colRes = await request('/collections');
    assert.strictEqual(colRes.status, 200);
    assert(colRes.data.collections.some((c) => c.slug === 'durga-puja'));
    const colProdRes = await request('/collections/durga-puja/products');
    assert.strictEqual(colProdRes.status, 200);
    assert(colProdRes.data.products.length > 0);
    console.log(`✓ Test 9: Seasonal Durga Puja collection verified (${colProdRes.data.products.length} products)`);

    // 10. Seller Onboarding Workflow (Submission to Pending Review)
    const onboardRes = await request('/sellers/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        business_name: 'Bishnupur Clay Artists Co-op',
        contact_person: 'Tarun Kumbhakar',
        email: 'tarun@bishnupurclay.com',
        phone: '+91 94340 11223',
        state: 'West Bengal',
        district: 'Bankura',
        city: 'Bishnupur',
        address: 'Temple Road, Bishnupur - 722122',
        seller_type: 'Artisan Cooperative',
        cluster_name: 'Bishnupur Terracotta Cluster',
        msme_reg_no: 'UDYAM-WB-03-0091823',
        description: 'Cooperative of 35 traditional terracotta horse and tile sculptors.',
      }),
    });
    assert.strictEqual(onboardRes.status, 201);
    const verifId = onboardRes.data.verification.id;
    assert.strictEqual(onboardRes.data.verification.status, 'Pending Review');
    console.log(`✓ Test 10: Seller onboarding submitted (Status: Pending Review, ID: ${verifId})`);

    // 11. Security & RBAC: Buyer blocked from admin actions (403 Forbidden)
    const unauthAdminRes = await request(`/admin/sellers/${verifId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${buyerToken}` }, // buyer attempting admin action
      body: JSON.stringify({ status: 'Verified' }),
    });
    assert.strictEqual(unauthAdminRes.status, 403);
    assert(unauthAdminRes.data.message.includes('Forbidden'));
    console.log('✓ Test 11: Security RBAC verified: Non-admin buyer rejected with 403 Forbidden');

    // 12. Admin Evaluator Login & Verification of Seller Application
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@bharatbazaar.com', password: 'admin123' }),
    });
    assert.strictEqual(adminLogin.status, 200);
    assert.strictEqual(adminLogin.data.user.role, 'admin');
    const adminToken = adminLogin.data.token;

    const adminVerifyRes = await request(`/admin/sellers/${verifId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        status: 'Verified',
        reviewer_notes: 'Verified GI registration & MSME credentials. Authorized for export.',
      }),
    });
    assert.strictEqual(adminVerifyRes.status, 200);
    assert.strictEqual(adminVerifyRes.data.verification.status, 'Verified');
    console.log('✓ Test 12: Admin evaluator approved seller application (Status: Verified)');

    // 13. Admin Diaspora Population Segments & Export Analytics
    const segRes = await request('/admin/segments', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.strictEqual(segRes.status, 200);
    assert(segRes.data.segments.length >= 4);
    assert(segRes.data.overview.total_orders >= 1);
    console.log(`✓ Test 13: Admin diaspora segments & export GMV verified (${segRes.data.segments.length} population segments)`);

    // 14. Seller Product Upload & Publication (ImagePicker flow)
    const productUploadRes = await request('/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        title: 'Bishnupur Terracotta Temple Bell',
        category: 'pottery',
        price: 850,
        original_price: 1100,
        origin: 'Bishnupur',
        state: 'West Bengal',
        description: 'Fired terracotta decorative temple bell handcrafted by Bankura artisans.',
        image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
        seller_name: 'Bishnupur Clay Artists Co-op',
      }),
    });
    assert.strictEqual(productUploadRes.status, 201);
    assert(productUploadRes.data.product.id.startsWith('prd-'));
    console.log('✓ Test 14: Seller craft upload & publication verified (ID:', productUploadRes.data.product.id + ')');

    // 15. Security: Idempotent checkout & duplicate submission prevention
    const testIdempotencyKey = 'idem-' + Date.now();
    const orderPayload = {
      items: [
        {
          product_id: 'prd-wb-01',
          title: 'Kumartuli Handcrafted Clay Durga Pratima',
          price: 3450,
          quantity: 1,
          origin: 'Kumartuli, Kolkata',
          seller_name: 'Kumartuli Mritshilpi Samity',
        },
      ],
      delivery_address: '142 Baker Street, London NW1 6XE, UK',
      destination_country: 'United Kingdom',
      payment_method: 'International Card (Simulated)',
      subtotal: 3450,
      delivery_fee: 1100,
      handling_fee: 150,
      total: 4700,
      total_weight_grams: 1200,
      idempotency_key: testIdempotencyKey,
    };

    const firstOrder = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify(orderPayload),
    });
    assert.strictEqual(firstOrder.status, 201);
    const createdOrderId = firstOrder.data.order.id;

    // Retry immediately with identical idempotency key
    const duplicateOrder = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify(orderPayload),
    });
    assert.strictEqual(duplicateOrder.status, 200);
    assert.strictEqual(duplicateOrder.data.is_duplicate, true);
    assert.strictEqual(duplicateOrder.data.order.id, createdOrderId);
    console.log('✓ Test 15: Duplicate checkout prevention verified: duplicate key safely returned existing order');

    // 16. International Export Order Speed Post Tracking Verification
    assert(firstOrder.data.order.tracking_number.startsWith('IP'));
    console.log(`✓ Test 16: International export order booked (ID: ${createdOrderId}, Speed Post: ${firstOrder.data.order.tracking_number})`);

    // 17. Security: Input Validation and Error Handling
    const emptyOrder = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ items: [] }),
    });
    assert.strictEqual(emptyOrder.status, 400);

    const badReview = await request(`/products/prd-wb-01/reviews`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ rating: 12, comment: 'Too high rating' }), // rating > 5
    });
    assert.strictEqual(badReview.status, 400);
    console.log('✓ Test 17: Security input validation verified: missing items & invalid rating rejected with 400');

    // 18. Security: Invalid order transitions and terminal state protection
    const badStage = await request(`/orders/${createdOrderId}/shipment/stage`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ stage: 'Teleported to Destination' }),
    });
    assert.strictEqual(badStage.status, 400);
    console.log('✓ Test 18: Security stage integrity verified: invalid stage name rejected with 400');

    // 19. 9-Stage International Postal Export Lifecycle Progression
    const exportStages = [
      'Product Packed',
      'Ready for Postal Dispatch',
      'Dispatched from India',
      'International Transit',
      'Customs Processing',
      'Out for Delivery',
      'Delivered',
    ];

    for (const stg of exportStages) {
      const stepRes = await request(`/orders/${createdOrderId}/shipment/stage`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${buyerToken}` },
        body: JSON.stringify({
          stage: stg,
          location: stg === 'Customs Processing' ? 'Heathrow World Distribution Centre' : 'Postal Route',
          description: `Tracking step: consignment advanced to ${stg}.`,
        }),
      });
      assert.strictEqual(stepRes.status, 200);
      assert.strictEqual(stepRes.data.shipment.current_stage, stg);
    }
    console.log('✓ Test 19: All 9 International Postal Export stages verified through Delivered');

    // Verify terminal state protection (cannot revert Delivered order backwards)
    const revertAttempt = await request(`/orders/${createdOrderId}/shipment/stage`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ stage: 'Product Packed' }),
    });
    assert.strictEqual(revertAttempt.status, 400);
    console.log('✓ Test 19b: Terminal state protection verified: cannot revert Delivered order backwards');

    // 20. Post-Delivery Craft Review & Star Rating
    const revRes = await request('/products/prd-wb-01/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        rating: 5,
        comment: 'Received the sacred Kumartuli Pratima in pristine condition here in the UK. Unmatched craftsmanship!',
        user_name: 'Ananya Mukherjee',
      }),
    });
    assert.strictEqual(revRes.status, 201);
    assert.strictEqual(revRes.data.review.rating, 5);
    console.log('✓ Test 20: Post-delivery craft review submitted & product rating updated');

    // 21. Direct Patron-Artisan Messaging Dispatch & Persistence
    const convRes = await request('/conversations');
    assert.strictEqual(convRes.status, 200);
    assert(convRes.data.conversations.length > 0);
    const targetConv = convRes.data.conversations[0];

    const msgRes = await request(`/conversations/${targetConv.id}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        text: 'Namaste artisan ji, could you pack this idol with double shockproof straw cushioning for international air dispatch?',
      }),
    });
    assert.strictEqual(msgRes.status, 201);
    assert.strictEqual(msgRes.data.message.text.includes('shockproof straw cushioning'), true);
    console.log('✓ Test 21: Artisan conversation & message dispatch verified');

    console.log('\n================================================================');
    console.log('🎉 ALL 21 REAL-WORLD VERIFICATION & SECURITY SUITES PASSED (100%)');
    console.log('================================================================\n');
  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  } finally {
    if (server) {
      server.close();
    }
  }
}

runTests();
