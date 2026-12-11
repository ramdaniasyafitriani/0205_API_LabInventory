const pool = require('../config/db');

const userModel = {
  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findByEmailOrNim(email, nim) {
    const [rows] = await pool.query(
      'SELECT id FROM users WHERE email = ? OR (? IS NOT NULL AND nim = ?)',
      [email, nim || null, nim || null]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, nim, email, role, refresh_token, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async findAll(searchPattern) {
    const [rows] = await pool.query(
      `SELECT id, name, nim, email, role, created_at
       FROM users
       WHERE name LIKE ? OR email LIKE ? OR COALESCE(nim, '') LIKE ?
       ORDER BY id DESC`,
      [searchPattern, searchPattern, searchPattern]
    );
    return rows;
  },

  async create({ name, nim, email, passwordHash, role = 'Mahasiswa' }) {
    const [result] = await pool.query(
      `INSERT INTO users (name, nim, email, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`,
      [name, nim || null, email, passwordHash, role]
    );
    return result.insertId;
  },

  async updateProfile(id, { name, nim }) {
    await pool.query(
      'UPDATE users SET name = ?, nim = ? WHERE id = ?',
      [name, nim || null, id]
    );
  },

  async updateRefreshToken(id, refreshToken) {
    await pool.query(
      'UPDATE users SET refresh_token = ? WHERE id = ?',
      [refreshToken, id]
    );
  },

  async findAdmins() {
    const [rows] = await pool.query("SELECT id FROM users WHERE role = 'Admin'");
    return rows;
  },
};

module.exports = userModel;