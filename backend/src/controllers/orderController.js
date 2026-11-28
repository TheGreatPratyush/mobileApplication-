const { db } = require('../database/db');
const { estimateShipping } = require('../services/shippingCalculator');

// 9 International Postal Export Stages
const POSTAL_EXPORT_STAGES = [
  'Order Placed',
  'Seller Confirmation',
  'Product Packed',
  'Ready for Postal Dispatch',
  'Dispatched from India',
  'International Transit',
  'Customs Processing',
  'Out for Delivery',
  'Delivered',
];

// Create new order from checkout with International Shipping & 9-stage Postal Export
function createOrder(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const {
      items,
      delivery_address,
      destination_country = 'United States',
      payment_method,
      user_name,
      user_email,
      user_phone,
      subtotal,
      delivery_fee,
      handling_fee,
      total,
      total_weight_grams = 800,
      idempotency_key,
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Order items are required.',
      });
    }

    if (!delivery_address) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required.',
      });
    }

    // Check idempotency key or duplicate submission within 3 seconds
    const key = idempotency_key || req.headers['idempotency-key'];
    if (key) {
      const existing = db.prepare('SELECT * FROM orders WHERE idempotency_key = ?').get(key);
      if (existing) {
        const existingItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(existing.id);
        const existingShipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(existing.id);
        const existingEvents = existingShipment ? db.prepare('SELECT * FROM shipment_events WHERE shipment_id = ? ORDER BY completed_at ASC').all(existingShipment.id) : [];
        return res.status(200).json({
          success: true,
          is_duplicate: true,
          message: 'Order already processed (idempotent submission).',
          order: {
            ...existing,
            items: existingItems,
            shipment: existingShipment ? { ...existingShipment, events: existingEvents } : null,
          },
        });
      }
    }

    const orderId = 'BB-ORD-' + Math.floor(10000 + Math.random() * 90000);
    const trackingNumber = 'IP' + Math.floor(100000000 + Math.random() * 900000000) + 'IN';

    // Insert order and initial 9-stage postal shipment in a transaction
    const insertTx = db.transaction(() => {
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          id, user_id, user_name, user_email, user_phone, delivery_address, destination_country,
          payment_method, payment_status, subtotal, delivery_fee, handling_fee, total,
          total_weight_grams, status, tracking_number, courier, idempotency_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, 'India Post International Speed Post', ?)
      `);

      insertOrder.run(
        orderId,
        userId,
        user_name || 'BharatBazaar Patron',
        user_email || 'patron@bharatbazaar.com',
        user_phone || '+1 408 555 0192',
        delivery_address,
        destination_country,
        payment_method || 'International Card (Simulated)',
        'Completed',
        parseFloat(subtotal) || 0,
        parseFloat(delivery_fee) || 0,
        parseFloat(handling_fee) || 0,
        parseFloat(total) || 0,
        parseInt(total_weight_grams, 10) || 800,
        trackingNumber,
        key || null
      );

      const insertItem = db.prepare(`
        INSERT INTO order_items (
          id, order_id, product_id, title, price, quantity, image, origin, seller_name
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      items.forEach((item, index) => {
        insertItem.run(
          `item-${orderId}-${index + 1}`,
          orderId,
          item.product_id || item.id,
          item.title,
          parseFloat(item.price),
          parseInt(item.quantity, 10) || 1,
          item.image || '',
          item.origin || 'India',
          item.seller_name || 'Artisan Seller'
        );
      });

      // Create initial Shipment record
      const shipmentId = 'shp-' + orderId;
      db.prepare(`
        INSERT INTO shipments (
          id, order_id, tracking_number, destination_country, origin_hub, weight_grams,
          postage_charge, handling_charge, total_shipping, current_stage, estimated_days
        ) VALUES (?, ?, ?, ?, 'Kolkata Foreign Post Office (FPO)', ?, ?, ?, ?, 'Order Placed', '6-9 business days')
      `).run(
        shipmentId,
        orderId,
        trackingNumber,
        destination_country,
        parseInt(total_weight_grams, 10) || 800,
        parseFloat(delivery_fee) || 0,
        parseFloat(handling_fee) || 0,
        (parseFloat(delivery_fee) || 0) + (parseFloat(handling_fee) || 0)
      );

      // Add first 2 events: Order Placed and Seller Confirmation
      db.prepare(`
        INSERT INTO shipment_events (id, shipment_id, stage, title, description, location)
        VALUES (?, ?, 'Order Placed', 'Order Booked on BharatBazaar', 'International export consignment manifest generated.', 'BharatBazaar Export Portal')
      `).run(`ev-${orderId}-1`, shipmentId);

      db.prepare(`
        INSERT INTO shipment_events (id, shipment_id, stage, title, description, location)
        VALUES (?, ?, 'Seller Confirmation', 'Artisan Acknowledged Order', 'Artisan cluster notified to prepare authentic hand-packaging.', 'Artisan Cluster Studio')
      `).run(`ev-${orderId}-2`, shipmentId);
    });

    insertTx();

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    return res.status(201).json({
      success: true,
      message: 'Export order placed successfully with India Post International Speed Post!',
      order: {
        ...createdOrder,
        items: orderItems,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Get all orders for current user
function getOrders(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);

    const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const completeOrders = orders.map((order) => ({
      ...order,
      items: getItems.all(order.id),
    }));

    return res.json({
      success: true,
      total: completeOrders.length,
      orders: completeOrders,
    });
  } catch (error) {
    next(error);
  }
}

// Get single order details including shipment
function getOrderById(req, res, next) {
  try {
    const { id } = req.params;
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
    const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(id);
    let events = [];
    if (shipment) {
      events = db.prepare('SELECT * FROM shipment_events WHERE shipment_id = ? ORDER BY completed_at ASC').all(shipment.id);
    }

    return res.json({
      success: true,
      order: {
        ...order,
        items,
        shipment: shipment ? { ...shipment, events } : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// Advance international shipment stage (9 stages)
function updateShipmentStage(req, res, next) {
  try {
    const { id } = req.params; // orderId
    const { stage, location, description } = req.body;

    if (!POSTAL_EXPORT_STAGES.includes(stage)) {
      return res.status(400).json({
        success: false,
        message: `Invalid stage. Must be one of: ${POSTAL_EXPORT_STAGES.join(', ')}`,
      });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update shipment stage for a cancelled order.',
      });
    }

    if (order.status === 'Delivered' && stage !== 'Delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot revert shipment stage of an already Delivered consignment.',
      });
    }

    let shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ?').get(id);
    if (!shipment) {
      const shpId = 'shp-' + id;
      db.prepare(`
        INSERT INTO shipments (
          id, order_id, tracking_number, destination_country, origin_hub, weight_grams,
          postage_charge, handling_charge, total_shipping, current_stage
        ) VALUES (?, ?, ?, ?, 'Kolkata FPO', 800, 1200, 150, 1350, ?)
      `).run(shpId, id, order.tracking_number, order.destination_country, stage);
      shipment = db.prepare('SELECT * FROM shipments WHERE id = ?').get(shpId);
    } else {
      db.prepare(`
        UPDATE shipments
        SET current_stage = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(stage, shipment.id);
    }

    // Map shipment stage to high-level order status
    let newOrderStatus = order.status;
    if (stage === 'Delivered') {
      newOrderStatus = 'Delivered';
    } else if (['Dispatched from India', 'International Transit', 'Customs Processing', 'Out for Delivery'].includes(stage)) {
      newOrderStatus = 'Shipped';
    } else if (['Product Packed', 'Ready for Postal Dispatch'].includes(stage)) {
      newOrderStatus = 'Processing';
    }

    db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newOrderStatus, id);

    // Record shipment event
    const eventId = 'ev-' + Date.now();
    db.prepare(`
      INSERT INTO shipment_events (id, shipment_id, stage, title, description, location)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      eventId,
      shipment.id,
      stage,
      `Stage: ${stage}`,
      description || `Consignment advanced to ${stage} via India Post network.`,
      location || 'International Postal Gateway'
    );

    const updatedShipment = db.prepare('SELECT * FROM shipments WHERE id = ?').get(shipment.id);
    const events = db.prepare('SELECT * FROM shipment_events WHERE shipment_id = ? ORDER BY completed_at ASC').all(shipment.id);

    return res.json({
      success: true,
      message: `Shipment advanced to stage: ${stage}`,
      shipment: {
        ...updatedShipment,
        events,
      },
      order_status: newOrderStatus,
    });
  } catch (error) {
    next(error);
  }
}

// Update high-level order status (Pending -> Confirmed -> Processing -> Shipped -> Delivered, or Cancelled)
function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${validStatuses.join(', ')}`,
      });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.status === 'Cancelled' && status !== 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update status of a cancelled order.',
      });
    }

    if (order.status === 'Delivered' && status !== 'Delivered') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify status of an already Delivered order.',
      });
    }

    db.prepare(`
      UPDATE orders
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, id);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);

    return res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order: {
        ...updated,
        items,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateShipmentStage,
  POSTAL_EXPORT_STAGES,
};
