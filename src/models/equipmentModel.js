const pool = require('../config/db');

const equipmentModel = {
  async findAll({ searchPattern, categoryId }) {
    let sql = `
      SELECT e.*, c.name AS category_name
      FROM equipments e
      JOIN lab_categories c ON e.category_id = c.id
      WHERE (e.name LIKE ? OR COALESCE(e.serial_number, '') LIKE ? OR COALESCE(e.description, '') LIKE ?)
    `;
    const params = [searchPattern, searchPattern, searchPattern];

    if (categoryId && Number(categoryId) > 0) {
      sql += ' AND e.category_id = ?';
      params.push(Number(categoryId));
    }
    sql += ' ORDER BY e.created_at DESC';

    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.*, c.name AS category_name
       FROM equipments e
       JOIN lab_categories c ON e.category_id = c.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findRawById(id) {
    const [rows] = await pool.query('SELECT * FROM equipments WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async countActiveBorrowings(equipmentId) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS total FROM borrowings
       WHERE equipment_id = ? AND status IN ('PENDING', 'APPROVED', 'ACTIVE', 'OVERDUE')`,
      [equipmentId]
    );
    return rows[0]?.total || 0;
  },

  async create(payload) {
    const [result] = await pool.query(
      `INSERT INTO equipments
       (category_id, name, serial_number, description, total_stock, available_stock, \`condition\`, photo_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.categoryId,
        payload.name,
        payload.serialNumber || null,
        payload.description || null,
        payload.totalStock,
        payload.availableStock,
        payload.condition || 'Baik',
        payload.photoPath || null,
      ]
    );
    return result.insertId;
  },

  async update(id, payload) {
    await pool.query(
      `UPDATE equipments
       SET category_id = ?, name = ?, serial_number = ?, description = ?,
           total_stock = ?, available_stock = ?, \`condition\` = ?, photo_path = ?
       WHERE id = ?`,
      [
        payload.categoryId,
        payload.name,
        payload.serialNumber || null,
        payload.description || null,
        payload.totalStock,
        payload.availableStock,
        payload.condition || 'Baik',
        payload.photoPath || null,
        id,
      ]
    );
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM equipments WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = equipmentModel;