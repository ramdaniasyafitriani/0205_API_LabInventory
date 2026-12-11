const categoryModel = require('../models/categoryModel');
const { AppError, requireNonEmpty, sanitizeText } = require('../utils/validationHelper');

const categoryService = {
  async list(search) {
    const pattern = `%${sanitizeText(search) || ''}%`;
    return categoryModel.findAll(pattern);
  },

  async create({ name, description }) {
    const cleanName = requireNonEmpty(name, 'Nama kategori');
    const cleanDesc = sanitizeText(description);

    const dup = await categoryModel.findDuplicateName(cleanName);
    if (dup.length > 0) {
      throw new AppError(409, 'Nama kategori sudah terdaftar');
    }

    const id = await categoryModel.create({ name: cleanName, description: cleanDesc });
    return categoryModel.findById(id);
  },

  async update(id, { name, description }) {
    const existing = await categoryModel.findById(id);
    if (!existing) {
      throw new AppError(404, 'Kategori tidak ditemukan');
    }

    const cleanName = requireNonEmpty(name, 'Nama kategori');
    const cleanDesc = description !== undefined ? sanitizeText(description) : existing.description;

    const dup = await categoryModel.findDuplicateName(cleanName, id);
    if (dup.length > 0) {
      throw new AppError(409, 'Nama kategori sudah digunakan oleh kategori lain');
    }

    await categoryModel.update(id, { name: cleanName, description: cleanDesc });
    return categoryModel.findById(id);
  },

  async remove(id) {
    const existing = await categoryModel.findById(id);
    if (!existing) {
      throw new AppError(404, 'Kategori tidak ditemukan');
    }

    const usedCount = await categoryModel.countEquipmentsByCategory(id);
    if (usedCount > 0) {
      throw new AppError(
        409,
        'Kategori tidak dapat dihapus karena masih memiliki alat laboratorium terkait'
      );
    }

    await categoryModel.remove(id);
  },
};

module.exports = categoryService;