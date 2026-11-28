const { db } = require('../database/db');

// Create new order from checkout
function createOrder(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const {
      items,
      delivery_address,
      payment_method,
      user_name,
      user_email,
      user_phone,
      subtotal,
      delivery_fee,
      total
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Order items are required.'
      });
    }

    if (!delivery_address) {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required.'
      });
    }

    const orderId = 'BB-ORD-' + Math.floor(10000 + Math.random() * 90000);
    const trackingNumber = 'IP' + Math.floor(100000000 + Math.random() * 900000000) + 'IN';

    // Insert order in a transaction
    const insertOrderTx = db.transaction(() => {
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          id, user_id, user_name, user_email, user_phone, delivery_address,
          payment_method, payment_status, subtotal, delivery_fee, total,
          status, tracking_number, courier
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insertOrder.run(
        orderId,
        userId,
        user_name || 'BharatBazaar Patron',
        user_email || 'patron@bharatbazaar.com',
        user_phone || '+91 98765 43210',
        delivery_address,
        payment_method || 'UPI (Instant Pay)',
        'Completed',
        parseFloat(subtotal) || 0,
        parseFloat(delivery_fee) || 0,
        parseFloat(total) || 0,
        'Confirmed',
        trackingNumber,
        'India Post Speed Post'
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
          parseInt(item.quantity) || 1,
          item.image || '',
          item.origin || 'India',
          item.seller_name || 'Artisan Seller'
        );
      });
    });

    insertOrderTx();

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully with India Post Speed Post delivery!',
      order: {
        ...createdOrder,
        items: orderItems
      }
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
    const completeOrders = orders.map(order => ({
      ...order,
      items: getItems.all(order.id)
    }));

    return res.json({
      success: true,
      total: completeOrders.length,
      orders: completeOrders
    });
  } catch (error) {
    next(error);
  }
}

// Get single order details
function getOrderById(req, res, next) {
  try {
    const { id } = req.params;
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);

    return res.json({
      success: true,
      order: {
        ...order,
        items
      }
    });
  } catch (error) {
    next(error);
  }
}

// Update order status (Pending -> Confirmed -> Processing -> Shipped -> Delivered, or Cancelled)
function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed: ${validStatuses.join(', ')}`
      });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    const update = db.prepare(`
      UPDATE orders
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    update.run(status, id);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);

    return res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order: {
        ...updated,
        items
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};
