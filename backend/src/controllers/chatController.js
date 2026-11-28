const { db } = require('../database/db');

// List user conversations
function getConversations(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const conversations = db.prepare(`
      SELECT * FROM conversations
      WHERE user_id = ?
      ORDER BY last_message_time DESC
    `).all(userId);

    return res.json({
      success: true,
      conversations
    });
  } catch (error) {
    next(error);
  }
}

// Start or get existing conversation with a seller
function startConversation(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const { seller_id, product_id } = req.body;

    const seller = db.prepare('SELECT * FROM sellers WHERE id = ?').get(seller_id || 'sel-01');
    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found.'
      });
    }

    let product = null;
    if (product_id) {
      product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
    }

    // Check if conversation exists
    let conv = db.prepare(`
      SELECT * FROM conversations
      WHERE user_id = ? AND seller_id = ?
    `).get(userId, seller.id);

    if (!conv) {
      const convId = 'cnv-' + Date.now();
      const insert = db.prepare(`
        INSERT INTO conversations (
          id, user_id, seller_id, seller_name, seller_avatar, product_id, product_title, last_message
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      insert.run(
        convId,
        userId,
        seller.id,
        seller.name,
        seller.avatar,
        product ? product.id : null,
        product ? product.title : 'Artisan Enquiry',
        'Conversation started'
      );

      conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convId);
    }

    return res.json({
      success: true,
      conversation: conv
    });
  } catch (error) {
    next(error);
  }
}

// Get messages for a conversation
function getMessages(req, res, next) {
  try {
    const { id } = req.params;
    const conversation = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.'
      });
    }

    const messages = db.prepare(`
      SELECT * FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
    `).all(id);

    return res.json({
      success: true,
      conversation,
      messages
    });
  } catch (error) {
    next(error);
  }
}

// Send a new message
function sendMessage(req, res, next) {
  try {
    const { id } = req.params; // conversationId
    const userId = req.userId || 'usr-demo-01';
    const { text, sender_name } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message text cannot be empty.'
      });
    }

    const conversation = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.'
      });
    }

    const msgId = 'msg-' + Date.now();
    const insertMsg = db.prepare(`
      INSERT INTO messages (id, conversation_id, sender_id, sender_name, text, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP)
    `);

    insertMsg.run(
      msgId,
      id,
      userId,
      sender_name || 'Priya Sharma',
      text.trim()
    );

    // Update conversation last message
    db.prepare(`
      UPDATE conversations
      SET last_message = ?, last_message_time = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(text.trim(), id);

    const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);

    // Automatic artisan reply simulation for rich real-time interaction
    setTimeout(() => {
      try {
        const replyId = 'msg-artisan-' + Date.now();
        const artisanReplies = [
          "Thank you for reaching out! We take great pride in our traditional craft and will prepare your package with extra care.",
          "Namaste! Yes, every piece is 100% handcrafted by our artisan community. Feel free to ask any questions about customization.",
          "Dhanyawad! We have dispatched your item with India Post Speed Post. You will receive real-time SMS updates."
        ];
        const randomReply = artisanReplies[Math.floor(Math.random() * artisanReplies.length)];

        const insertReply = db.prepare(`
          INSERT INTO messages (id, conversation_id, sender_id, sender_name, text, status, created_at)
          VALUES (?, ?, ?, ?, ?, 'sent', CURRENT_TIMESTAMP)
        `);
        insertReply.run(
          replyId,
          id,
          conversation.seller_id,
          conversation.seller_name,
          randomReply
        );

        db.prepare(`
          UPDATE conversations
          SET last_message = ?, last_message_time = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(randomReply, id);
      } catch (err) {
        console.error('Error generating artisan reply:', err);
      }
    }, 1500);

    return res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getConversations,
  startConversation,
  getMessages,
  sendMessage
};
