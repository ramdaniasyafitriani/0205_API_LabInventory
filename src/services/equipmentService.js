const equipmentModel = require('../models/equipmentModel');
const categoryModel = require('../models/categoryModel');
const {
  AppError,
  requireNonEmpty,
  sanitizeText,
  parseNonNegativeInt,
} = require('../utils/validationHelper');

const equipmentService = {
  async list({ search, categoryId }) {
    const pattern = `%${sanitizeText(search) || ''}%`;
    return equipmentModel.findAll({ searchPattern: pattern, categoryId });
  },

  async detail(id) {
    const item = await equipmentModel.findById(id);
    if (!item) {
      throw new AppError(404, 'Alat laboratorium tidak ditemukan');
    }
    return item;
  },

  async create(body, file) {
    const categoryId = parseNonNegativeInt(body.category_id, 'Kategori', false);
    const category = await categoryModel.findById(categoryId);
    if (!category) {
      throw new AppError(404, 'Kategori alat tidak ditemukan');
    }

    const name = requireNonEmpty(body.name, 'Nama alat');
    const totalStock = parseNonNegativeInt(body.total_stock ?? 0, 'Total stok', true);
    const availableStock =
      body.available_stock !== undefined && body.available_stock !== ''
        ? parseNonNegativeInt(body.available_stock, 'Stok tersedia', true)
        : totalStock;

    if (availableStock > totalStock) {
      throw new AppError(400, 'Stok tersedia tidak boleh melebihi total stok');
    }

    const photoPath = file ? `/uploads/${file.filename}` : null;
    const id = await equipmentModel.create({
      categoryId,
      name,
      serialNumber: sanitizeText(body.serial_number),
      description: sanitizeText(body.description),
      totalStock,
      availableStock,
      condition: sanitizeText(body.condition) || 'Baik',
      photoPath,
    });

    return equipmentModel.findById(id);
  },

  async update(id, body, file) {
    const existing = await equipmentModel.findRawById(id);
    if (!existing) {
      throw new AppError(404, 'Alat laboratorium tidak ditemukan');
    }

    const categoryId =
      body.category_id !== undefined && body.category_id !== ''
        ? parseNonNegativeInt(body.category_id, 'Kategori', false)
        : existing.category_id;

    const category = await categoryModel.findById(categoryId);
    if (!category) {
      throw new AppError(404, 'Kategori alat tidak ditemukan');
    }

    const name = body.name !== undefined ? requireNonEmpty(body.name, 'Nama alat') : existing.name;
    const totalStock =
      body.total_stock !== undefined && body.total_stock !== ''
        ? parseNonNegativeInt(body.total_stock, 'Total stok', true)
        : existing.total_stock;

    const borrowedOut = existing.total_stock - existing.available_stock;
    if (totalStock < borrowedOut) {
      throw new AppError(
        400,
        `Total stok tidak boleh kurang dari unit yang sedang dipinjam (${borrowedOut})`
      );
    }

    const availableStock =
      body.available_stock !== undefined && body.available_stock !== ''
        ? parseNonNegativeInt(body.available_stock, 'Stok tersedia', true)
        : Math.max(0, totalStock - borrowedOut);

    if (availableStock > totalStock) {
      throw new AppError(400, 'Stok tersedia tidak boleh melebihi total stok');
    }

    const photoPath = file ? `/uploads/${file.filename}` : existing.photo_path;

    await equipmentModel.update(id, {
      categoryId,
      name,
      serialNumber:
        body.serial_number !== undefined ? sanitizeText(body.serial_number) : existing.serial_number,
      description:
        body.description !== undefined ? sanitizeText(body.description) : existing.description,
      totalStock,
      availableStock,
      condition:
        body.condition !== undefined
          ? sanitizeText(body.condition) || 'Baik'
          : existing.condition,
      photoPath,
    });

    return equipmentModel.findById(id);
  },

  async remove(id) {
    const existing = await equipmentModel.findRawById(id);
    if (!existing) {
      throw new AppError(404, 'Alat laboratorium tidak ditemukan');
    }

    const activeCount = await equipmentModel.countActiveBorrowings(id);
    if (activeCount > 0) {
      throw new AppError(
        409,
        'Alat tidak dapat dihapus karena masih memiliki transaksi peminjaman aktif'
      );
    }

    await equipmentModel.remove(id);
  },
};

module.exports = equipmentService;