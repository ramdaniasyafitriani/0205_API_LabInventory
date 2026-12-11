const pool = require('../config/db');

const borrowingModel = {
  async findAll({ searchPattern, status, userId, isAdmin }) {
    let sql = `
      SELECT b.*, u.name AS borrower_name, u.nim AS borrower_nim,
             e.name AS equipment_name, e.photo_path AS equipment_photo,
             a.name AS admin_name
      FROM borrowings b
      JOIN users u ON b.user_id = u.id
      JOIN equipments e ON b.equipment_id = e.id
      LEFT JOIN users a ON b.admin_id = a.id
      WHERE (e.name LIKE ? OR u.name LIKE ? OR COALESCE(u.nim, '') LIKE ?)
    `;
    const params = [searchPattern, searchPattern, searchPattern];

    if (!isAdmin) {
      sql += ' AND b.user_id = ?';
      params.push(userId);
    }
    if (status && status !== 'ALL') {
      sql += ' AND b.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY b.created_at DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT b.*, u.name AS borrower_name, u.nim AS borrower_nim,
              e.name AS equipment_name, e.available_stock,
              a.name AS admin_name
       FROM borrowings b
       JOIN users u ON b.user_id = u.id
       JOIN equipments e ON b.equipment_id = e.id
       LEFT JOIN users a ON b.admin_id = a.id
       WHERE b.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findByIdAndUser(id, userId) {
    const [rows] = await pool.query(
      'SELECT * FROM borrowings WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0] || null;
  },

  async create(payload) {
    const [result] = await pool.query(
      `INSERT INTO borrowings
       (user_id, equipment_id, quantity, borrow_date, return_date, purpose, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        payload.userId,
        payload.equipmentId,
        payload.quantity,
        payload.borrowDate,
        payload.returnDate,
        payload.purpose || null,
      ]
    );
    return result.insertId;
  },

  async updatePending(id, { quantity, returnDate, purpose }) {
    await pool.query(
      'UPDATE borrowings SET quantity = ?, return_date = ?, purpose = ? WHERE id = ?',
      [quantity, returnDate, purpose, id]
    );
  },

  async cancelPending(id) {
    await pool.query("UPDATE borrowings SET status = 'CANCELLED' WHERE id = ?", [id]);
  },

  async updatePhotoBorrow(id, photoPath, adminId) {
    await pool.query(
      "UPDATE borrowings SET photo_borrow_path = ?, status = 'ACTIVE', admin_id = ? WHERE id = ?",
      [photoPath, adminId, id]
    );
  },

  async markOverdue() {
    await pool.query(
      "UPDATE borrowings SET status = 'OVERDUE' WHERE status = 'ACTIVE' AND CURDATE() > return_date"
    );
  },

  async findDueItems(userId, isAdmin) {
    const whereClause = isAdmin ? '1=1' : 'b.user_id = ?';
    const params = isAdmin ? [] : [userId];
    const [rows] = await pool.query(
      `SELECT b.id, b.user_id, b.return_date, b.status, e.name AS equipment_name,
              DATEDIFF(b.return_date, CURDATE()) AS days_left
       FROM borrowings b
       JOIN equipments e ON b.equipment_id = e.id
       WHERE ${whereClause} AND b.status IN ('ACTIVE', 'OVERDUE')`,
      params
    );
    return rows;
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM borrowings WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = borrowingModel;