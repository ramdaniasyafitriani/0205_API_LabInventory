const notificationService = require('../services/notificationService');

const notificationController = {
  async list(req, res, next) {
    try {
      const data = await notificationService.list(req.query.search, req.user);
      return res.json({
        success: true,
        message: 'Daftar notifikasi berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async markAsRead(req, res, next) {
    try {
      const data = await notificationService.markAsRead(req.params.id, req.body.is_read, req.user);
      return res.json({
        success: true,
        message: 'Status notifikasi diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await notificationService.remove(req.params.id, req.user);
      return res.json({
        success: true,
        message: 'Notifikasi berhasil dihapus',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = notificationController;