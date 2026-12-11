const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../config/jwt');
const {
  AppError,
  isValidEmail,
  sanitizeText,
  requireNonEmpty,
} = require('../utils/validationHelper');

const authService = {
  async register({ name, nim, email, password }) {
    const cleanName = requireNonEmpty(name, 'Nama lengkap');
    const cleanEmail = requireNonEmpty(email, 'Email').toLowerCase();
    const cleanPassword = String(password || '');
    const cleanNim = sanitizeText(nim);

    if (!isValidEmail(cleanEmail)) {
      throw new AppError(400, 'Format email tidak valid');
    }
    if (cleanPassword.length < 6) {
      throw new AppError(400, 'Kata sandi minimal 6 karakter');
    }

    const existing = await userModel.findByEmailOrNim(cleanEmail, cleanNim);
    if (existing.length > 0) {
      throw new AppError(409, 'Email atau NIM sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(cleanPassword, 10);
    const id = await userModel.create({
      name: cleanName,
      nim: cleanNim,
      email: cleanEmail,
      passwordHash,
      role: 'Mahasiswa',
    });

    return {
      id,
      name: cleanName,
      nim: cleanNim,
      email: cleanEmail,
      role: 'Mahasiswa',
    };
  },

  async login({ email, password }) {
    const cleanEmail = requireNonEmpty(email, 'Email').toLowerCase();
    if (!password) {
      throw new AppError(400, 'Kata sandi wajib diisi');
    }

    const user = await userModel.findByEmail(cleanEmail);
    if (!user) {
      throw new AppError(401, 'Email atau kata sandi tidak valid');
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError(401, 'Email atau kata sandi tidak valid');
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await userModel.updateRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        nim: user.nim,
        email: user.email,
        role: user.role,
      },
    };
  },

  async refreshToken(refreshToken) {
    const token = requireNonEmpty(refreshToken, 'Refresh token');
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch (_) {
      throw new AppError(401, 'Refresh token tidak valid atau kedaluwarsa');
    }

    const user = await userModel.findById(decoded.id);
    if (!user || user.refresh_token !== token) {
      throw new AppError(401, 'Refresh token tidak valid');
    }

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    await userModel.updateRefreshToken(user.id, newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  },

  async logout(userId) {
    await userModel.updateRefreshToken(userId, null);
  },

  async getProfile(userId) {
    const user = await userModel.findById(userId);
    if (!user) throw new AppError(404, 'Pengguna tidak ditemukan');
    return {
      id: user.id,
      name: user.name,
      nim: user.nim,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };
  },

  async updateProfile(userId, { name, nim }) {
    const cleanName = requireNonEmpty(name, 'Nama lengkap');
    const cleanNim = sanitizeText(nim);
    await userModel.updateProfile(userId, { name: cleanName, nim: cleanNim });
    return this.getProfile(userId);
  },

  async listUsers(search) {
    const pattern = `%${sanitizeText(search) || ''}%`;
    return userModel.findAll(pattern);
  },

  async createUserByAdmin({ name, nim, email, password, role }) {
    const cleanName = requireNonEmpty(name, 'Nama lengkap');
    const cleanEmail = requireNonEmpty(email, 'Email').toLowerCase();
    const cleanPassword = String(password || '');
    const cleanNim = sanitizeText(nim);
    const validRole = role === 'Admin' ? 'Admin' : 'Mahasiswa';

    if (!isValidEmail(cleanEmail)) throw new AppError(400, 'Format email tidak valid');
    if (cleanPassword.length < 6) throw new AppError(400, 'Kata sandi minimal 6 karakter');

    const existing = await userModel.findByEmailOrNim(cleanEmail, cleanNim);
    if (existing.length > 0) throw new AppError(409, 'Email atau NIM sudah terdaftar');

    const passwordHash = await bcrypt.hash(cleanPassword, 10);
    const id = await userModel.create({
      name: cleanName,
      nim: cleanNim,
      email: cleanEmail,
      passwordHash,
      role: validRole,
    });
    return { id, name: cleanName, nim: cleanNim, email: cleanEmail, role: validRole };
  },
};

module.exports = authService;