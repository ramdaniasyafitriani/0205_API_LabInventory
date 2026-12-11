const authService = require('../services/authService');

const authController = {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      return res.status(201).json({
        success: true,
        message: 'Registrasi berhasil, silakan login',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body);
      return res.json({
        success: true,
        message: 'Login berhasil',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const data = await authService.refreshToken(req.body.refreshToken);
      return res.json({
        success: true,
        message: 'Token berhasil diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.id);
      return res.json({
        success: true,
        message: 'Logout berhasil',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  },

  async getProfile(req, res, next) {
    try {
      const data = await authService.getProfile(req.user.id);
      return res.json({
        success: true,
        message: 'Profil berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const data = await authService.updateProfile(req.user.id, req.body);
      return res.json({
        success: true,
        message: 'Profil berhasil diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async listUsers(req, res, next) {
    try {
      const data = await authService.listUsers(req.query.search);
      return res.json({
        success: true,
        message: 'Daftar pengguna berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async createUserByAdmin(req, res, next) {
    try {
      const data = await authService.createUserByAdmin(req.body);
      return res.status(201).json({
        success: true,
        message: 'Pengguna berhasil ditambahkan',
        data,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;