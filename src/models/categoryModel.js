const pool = require('../config/db');

const categoryModel = {
  async findAll(searchPattern) {
    const [rows] = await pool.query(
      `SELECT c.*, COUNT(e.id) AS total_equipments
       FROM lab_categories c
       LEFT JOIN equipments e ON e.category_id = c.id
       WHERE c.name LIKE ? OR COALESCE(c.description, '') LIKE ?
       GROUP BY c.id
       ORDER BY c.name ASC`,
      [searchPattern, searchPattern]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM lab_categories WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async findDuplicateName(name, excludeId = null) {
    let sql = 'SELECT id FROM lab_categories WHERE LOWER(name) = LOWER(?)';
    const params = [name];
    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async countEquipmentsByCategory(categoryId) {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS total FROM equipments WHERE category_id = ?',
      [categoryId]
    );
    return rows[0]?.total || 0;
  },

  async create({ name, description }) {
    const [result] = await pool.query(
      'INSERT INTO lab_categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    return result.insertId;
  },

  async update(id, { name, description }) {
    await pool.query(
      'UPDATE lab_categories SET name = ?, description = ? WHERE id = ?',
      [name, description || null, id]
    );
  },

  async remove(id) {
    const [result] = await pool.query('DELETE FROM lab_categories WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = categoryModel;