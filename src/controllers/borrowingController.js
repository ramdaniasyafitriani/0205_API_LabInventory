const borrowingService = require('../services/borrowingService');

const borrowingController = {
  async list(req, res, next) {
    try {
      const data = await borrowingService.list(
        { search: req.query.search, status: req.query.status },
        req.user
      );
      return res.json({
        success: true,
        message: 'Data peminjaman berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async detail(req, res, next) {
    try {
      const data = await borrowingService.detail(req.params.id, req.user);
      return res.json({
        success: true,
        message: 'Detail peminjaman berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const data = await borrowingService.create(req.body, req.user);
      return res.status(201).json({
        success: true,
        message: 'Pengajuan peminjaman berhasil dikirim',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async updateOrCancelPending(req, res, next) {
    try {
      const data = await borrowingService.updateOrCancelPending(req.params.id, req.body, req.user);
      return res.json({
        success: true,
        message: 'Pengajuan peminjaman berhasil diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async verify(req, res, next) {
    try {
      const data = await borrowingService.verify(req.params.id, req.body, req.user);
      return res.json({
        success: true,
        message: 'Verifikasi peminjaman berhasil diproses',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async uploadBorrowPhoto(req, res, next) {
    try {
      const data = await borrowingService.uploadBorrowPhoto(req.params.id, req.file, req.user);
      return res.json({
        success: true,
        message: 'Serah terima dicatat, status peminjaman menjadi ACTIVE',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async uploadReturnPhoto(req, res, next) {
    try {
      const data = await borrowingService.uploadReturnPhoto(req.params.id, req.file, req.user);
      return res.json({
        success: true,
        message: 'Pengembalian berhasil dicatat dan stok diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async removeHistory(req, res, next) {
    try {
      await borrowingService.removeHistory(req.params.id);
      return res.json({
        success: true,
        message: 'Riwayat peminjaman berhasil dihapus',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = borrowingController;