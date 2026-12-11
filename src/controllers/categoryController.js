const categoryService = require('../services/categoryService');

const categoryController = {
  async list(req, res, next) {
    try {
      const data = await categoryService.list(req.query.search);
      return res.json({
        success: true,
        message: 'Daftar kategori berhasil dimuat',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const data = await categoryService.create(req.body);
      return res.status(201).json({
        success: true,
        message: 'Kategori berhasil ditambahkan',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const data = await categoryService.update(req.params.id, req.body);
      return res.json({
        success: true,
        message: 'Kategori berhasil diperbarui',
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await categoryService.remove(req.params.id);
      return res.json({
        success: true,
        message: 'Kategori berhasil dihapus',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = categoryController;