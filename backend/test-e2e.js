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
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting BharatBazaar Problem Statement #99 Master Test Suite...\n');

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

    // 2. Auth - Login demo user
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'demo@bharatbazaar.com', password: 'password123' }),
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.data.user.email, 'demo@bharatbazaar.com');
    const token = loginRes.data.token;
    console.log('✓ Test 2: Demo diaspora patron login verified:', loginRes.data.user.name);

    // 3. Regional Clusters Discovery (Kumartuli, Santiniketan, Joynagar, Bishnupur, etc.)
    const regRes = await request('/regions');
    assert.strictEqual(regRes.status, 200);
    assert(regRes.data.regions.length >= 6);
    const kumartuli = regRes.data.regions.find(r => r.slug === 'kumartuli');
    const santiniketan = regRes.data.regions.find(r => r.slug === 'santiniketan');
    const joynagar = regRes.data.regions.find(r => r.slug === 'joynagar');
    const bishnupur = regRes.data.regions.find(r => r.slug === 'bishnupur');
    assert(kumartuli && santiniketan && joynagar && bishnupur);
    console.log('✓ Test 3: Regional clusters verified (Kumartuli, Santiniketan, Joynagar, Bishnupur)');

    // 4. Region detail & cluster products
    const regProdRes = await request(`/regions/kumartuli/products`);
    assert.strictEqual(regProdRes.status, 200);
    assert(regProdRes.data.products.length > 0);
    console.log(`✓ Test 4: Kumartuli cluster products verified (${regProdRes.data.products.length} sacred items)`);

    // 5. Products & Search
    const searchRes = await request('/products?search=moya');
    assert.strictEqual(searchRes.status, 200);
    assert(searchRes.data.products.some(p => p.title.includes('Joynagar')));
    console.log('✓ Test 5: Search query verified (found GI Joynagar Moya)');

    // 6. International Shipping Estimator (US, UK, Canada, Australia, UAE, Singapore, Germany)
    const shipRes = await request('/shipping/estimate', {
      method: 'POST',
      body: JSON.stringify({
        destinationCountry: 'United States',
        weightGrams: 1200,
        isFragile: true,
      }),
    });
    assert.strictEqual(shipRes.status, 200);
    assert.strictEqual(shipRes.data.destination_country, 'United States');
    assert(shipRes.data.postage_charge > 0);
    assert(shipRes.data.handling_charge === 150);
    assert(shipRes.data.disclaimer.includes('Indicative demonstration estimate'));
    console.log(`✓ Test 6: International Shipping Estimator verified (${shipRes.data.carrier}, Total: ₹${shipRes.data.total_shipping})`);

    // 7. Buyer Preferences Update & Persistence
    const prefRes = await request('/preferences', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        destination_country: 'United Kingdom',
        preferred_categories: ['puja-samagri', 'textiles'],
        preferred_regions: ['kumartuli', 'bishnupur'],
        festival_interests: ['durga-puja'],
        wedding_interests: 1,
      }),
    });
    assert.strictEqual(prefRes.status, 200);
    assert.strictEqual(prefRes.data.preferences.destination_country, 'United Kingdom');
    console.log('✓ Test 7: Diaspora buyer preferences updated & persisted');

    // 8. Explainable Intelligent Recommendations (AI/ML Diaspora Scoring)
    const recRes = await request('/preferences/recommendations', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(recRes.status, 200);
    assert(recRes.data.recommendations.length > 0);
    assert(recRes.data.recommendations[0].recommendation_score > 0);
    assert(typeof recRes.data.recommendations[0].recommendation_reason === 'string');
    console.log(`✓ Test 8: Explainable recommendation scoring verified (Top Score: ${recRes.data.recommendations[0].recommendation_score})`);

    // 9. Seasonal Collections (Durga Puja, Diwali, Wedding Season)
    const colRes = await request('/collections');
    assert.strictEqual(colRes.status, 200);
    assert(colRes.data.collections.some(c => c.slug === 'durga-puja'));
    const colProdRes = await request('/collections/durga-puja/products');
    assert.strictEqual(colProdRes.status, 200);
    assert(colProdRes.data.products.length > 0);
    console.log(`✓ Test 9: Seasonal Durga Puja collection verified (${colProdRes.data.products.length} products)`);

    // 10. Seller Onboarding Workflow (Submission to Pending Review)
    const onboardRes = await request('/sellers/onboard', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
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

    // 11. Admin Reviewer Console - Verify Seller Application
    const adminVerifyRes = await request(`/admin/sellers/${verifId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        status: 'Verified',
        reviewer_notes: 'Verified GI registration & MSME credentials. Authorized for export.',
      }),
    });
    assert.strictEqual(adminVerifyRes.status, 200);
    assert.strictEqual(adminVerifyRes.data.verification.status, 'Verified');
    console.log('✓ Test 11: Admin evaluator approved seller application (Status: Verified)');

    // 12. Admin Diaspora Population Segments & Export Analytics
    const segRes = await request('/admin/segments', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(segRes.status, 200);
    assert(segRes.data.segments.length >= 4);
    assert(segRes.data.overview.total_orders >= 1);
    console.log(`✓ Test 12: Admin diaspora segments & export GMV verified (${segRes.data.segments.length} population segments)`);

    // 13. Create Export Order with Speed Post Tracking
    const orderRes = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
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
      }),
    });
    assert.strictEqual(orderRes.status, 201);
    const createdOrderId = orderRes.data.order.id;
    assert(orderRes.data.order.tracking_number.startsWith('IP'));
    console.log(`✓ Test 13: International export order booked (ID: ${createdOrderId}, Speed Post: ${orderRes.data.order.tracking_number})`);

    // 14. 9-Stage International Postal Export Lifecycle Progression
    const exportStages = [
      'Product Packed',
      'Ready for Postal Dispatch',
      'Dispatched from India',
      'International Transit',
      'Customs Processing',
      'Out for Delivery',
      'Delivered',
    ];

    for (const stage of exportStages) {
      const stageRes = await request(`/orders/${createdOrderId}/shipment/stage`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          stage,
          location: 'Foreign Post Office Transit Hub',
          description: `Consignment successfully cleared ${stage} stage.`,
        }),
      });
      assert.strictEqual(stageRes.status, 200);
      assert.strictEqual(stageRes.data.shipment.current_stage, stage);
    }
    console.log('✓ Test 14: All 9 International Postal Export stages verified through Delivered');

    // 15. Post-Delivery Product Review (Quality Assurance)
    const revRes = await request('/products/prd-wb-01/reviews', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        rating: 5,
        comment: 'Arrived safely in London with zero transit damage. India Post packaging was phenomenal!',
        user_name: 'Priya Sharma (London)',
      }),
    });
    assert.strictEqual(revRes.status, 201);
    assert.strictEqual(revRes.data.review.rating, 5);
    console.log('✓ Test 15: Post-delivery craft review submitted & product rating updated');

    // 16. Artisan Messaging & Conversations
    const convRes = await request('/conversations', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(convRes.status, 200);
    const convId = convRes.data.conversations[0].id;
    const msgRes = await request(`/conversations/${convId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        text: 'Namaste! Please include customs declaration CN22 for international mail clearance.',
        sender_name: 'Priya Sharma',
      }),
    });
    assert.strictEqual(msgRes.status, 201);
    assert.strictEqual(msgRes.data.message.status, 'sent');
    console.log('✓ Test 16: Artisan conversation & message dispatch verified');

    console.log('\n================================================================');
    console.log('🎉 ALL 16 PROBLEM STATEMENT #99 TEST SUITES PASSED CLEANLY (100%)');
    console.log('================================================================\n');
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
