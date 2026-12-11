const equipmentService = require('../services/equipmentService');

const equipmentController = {
  async list(req, res, next) {
    try {
      const data = await equipmentService.list({
        search: req.query.search,
        categoryId: req.query.category_id,
      });
      return res.json({
        success: true,
        message: 'Daftar alat laboratorium berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async detail(req, res, next) {
    try {
      const data = await equipmentService.detail(req.params.id);
      return res.json({
        success: true,
        message: 'Detail alat laboratorium berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const data = await equipmentService.create(req.body, req.file);
      return res.status(201).json({
        success: true,
        message: 'Alat laboratorium berhasil ditambahkan',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const data = await equipmentService.update(req.params.id, req.body, req.file);
      return res.json({
        success: true,
        message: 'Data alat laboratorium berhasil diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await equipmentService.remove(req.params.id);
      return res.json({
        success: true,
        message: 'Alat laboratorium berhasil dihapus',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = equipmentController;