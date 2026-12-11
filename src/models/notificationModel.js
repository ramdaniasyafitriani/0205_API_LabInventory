const pool = require('../config/db');

const notificationModel = {
  async findByUser(userId, searchPattern) {
    const [rows] = await pool.query(
      `SELECT * FROM notifications
       WHERE user_id = ? AND (title LIKE ? OR message LIKE ?)
       ORDER BY created_at DESC`,
      [userId, searchPattern, searchPattern]
    );
    return rows;
  },

  async countUnread(userId) {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    return rows[0]?.unread_count || 0;
  },

  async findByIdAndUser(id, userId) {
    const [rows] = await pool.query(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0] || null;
  },

  async hasTodayNotification(userId, borrowingId, type) {
    const [rows] = await pool.query(
      `SELECT id FROM notifications
       WHERE user_id = ? AND borrowing_id = ? AND type = ?
       AND DATE(created_at) = CURDATE()`,
      [userId, borrowingId, type]
    );
    return rows.length > 0;
  },

  async create(executor, { userId, borrowingId = null, title, message, type }) {
    const dbRef = executor || pool;
    await dbRef.query(
      `INSERT INTO notifications (user_id, borrowing_id, title, message, type, is_read)
       VALUES (?, ?, ?, ?, ?, FALSE)`,
      [userId, borrowingId, title, message, type]
    );
  },

  async updateReadStatus(id, isRead) {
    await pool.query('UPDATE notifications SET is_read = ? WHERE id = ?', [isRead, id]);
  },

  async removeByIdAndUser(id, userId) {
    const [result] = await pool.query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows;
  },
};

module.exports = notificationModel;