const pool = require('../config/db');
const borrowingModel = require('../models/borrowingModel');
const equipmentModel = require('../models/equipmentModel');
const userModel = require('../models/userModel');
const notificationModel = require('../models/notificationModel');
const {
  AppError,
  parseNonNegativeInt,
  validateDateRange,
  sanitizeText,
  requireNonEmpty,
} = require('../utils/validationHelper');

const borrowingService = {
  async list({ search, status }, user) {
    await borrowingModel.markOverdue();
    const pattern = `%${sanitizeText(search) || ''}%`;
    const cleanStatus = sanitizeText(status)?.toUpperCase() || 'ALL';
    return borrowingModel.findAll({
      searchPattern: pattern,
      status: cleanStatus,
      userId: user.id,
      isAdmin: user.role === 'Admin',
    });
  },

  async detail(id, user) {
    const tx = await borrowingModel.findById(id);
    if (!tx) throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
    if (user.role !== 'Admin' && tx.user_id !== user.id) {
      throw new AppError(403, 'Anda tidak berhak melihat transaksi ini');
    }
    return tx;
  },

  async create(body, user) {
    const equipmentId = parseNonNegativeInt(body.equipment_id, 'Alat', false);
    const quantity = parseNonNegativeInt(body.quantity, 'Jumlah unit', false);
    const borrowDate = requireNonEmpty(body.borrow_date, 'Tanggal pinjam');
    const returnDate = requireNonEmpty(body.return_date, 'Estimasi tanggal kembali');
    validateDateRange(borrowDate, returnDate);

    const equipment = await equipmentModel.findRawById(equipmentId);
    if (!equipment) throw new AppError(404, 'Alat laboratorium tidak ditemukan');
    if (quantity > equipment.available_stock) {
      throw new AppError(
        409,
        `Jumlah unit (${quantity}) melebihi stok tersedia (${equipment.available_stock})`
      );
    }

    const id = await borrowingModel.create({
      userId: user.id,
      equipmentId,
      quantity,
      borrowDate,
      returnDate,
      purpose: sanitizeText(body.purpose),
    });

    const admins = await userModel.findAdmins();
    for (const adm of admins) {
      await notificationModel.create(pool, {
        userId: adm.id,
        borrowingId: id,
        title: 'Pengajuan Peminjaman Baru',
        message: `${user.name} mengajukan peminjaman ${quantity} unit ${equipment.name}.`,
        type: 'NEW_REQUEST',
      });
    }

    return borrowingModel.findById(id);
  },

  async updateOrCancelPending(id, body, user) {
    const tx = await borrowingModel.findByIdAndUser(id, user.id);
    if (!tx) throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
    if (tx.status !== 'PENDING') {
      throw new AppError(
        400,
        'Hanya pengajuan berstatus PENDING yang dapat diubah atau dibatalkan'
      );
    }

    if (String(body.status || '').toUpperCase() === 'CANCELLED') {
      await borrowingModel.cancelPending(tx.id);
      return borrowingModel.findById(tx.id);
    }

    const quantity =
      body.quantity !== undefined ? parseNonNegativeInt(body.quantity, 'Jumlah unit', false) : tx.quantity;
    const returnDate = body.return_date ? sanitizeText(body.return_date) : tx.return_date;
    validateDateRange(tx.borrow_date, returnDate);

    const equipment = await equipmentModel.findRawById(tx.equipment_id);
    if (equipment && quantity > equipment.available_stock) {
      throw new AppError(409, 'Jumlah unit melebihi stok tersedia');
    }

    const purpose = body.purpose !== undefined ? sanitizeText(body.purpose) : tx.purpose;
    await borrowingModel.updatePending(tx.id, { quantity, returnDate, purpose });
    return borrowingModel.findById(tx.id);
  },

  async verify(id, { action, rejection_reason }, adminUser) {
    const cleanAction = String(action || '').toUpperCase();
    if (!['APPROVE', 'REJECT'].includes(cleanAction)) {
      throw new AppError(400, 'Aksi verifikasi harus APPROVE atau REJECT');
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [rows] = await conn.query(
        `SELECT b.*, e.name AS equipment_name, e.available_stock
         FROM borrowings b
         JOIN equipments e ON b.equipment_id = e.id
         WHERE b.id = ? FOR UPDATE`,
        [id]
      );
      if (rows.length === 0) {
        await conn.rollback();
        throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
      }

      const tx = rows[0];
      if (tx.status !== 'PENDING') {
        await conn.rollback();
        throw new AppError(400, 'Transaksi sudah diverifikasi sebelumnya');
      }

      if (cleanAction === 'APPROVE') {
        if (tx.quantity > tx.available_stock) {
          await conn.rollback();
          throw new AppError(409, 'Stok alat tidak mencukupi untuk disetujui');
        }

        await conn.query(
          'UPDATE equipments SET available_stock = available_stock - ? WHERE id = ?',
          [tx.quantity, tx.equipment_id]
        );
        await conn.query(
          "UPDATE borrowings SET status = 'APPROVED', admin_id = ? WHERE id = ?",
          [adminUser.id, tx.id]
        );
        await notificationModel.create(conn, {
          userId: tx.user_id,
          borrowingId: tx.id,
          title: 'Pengajuan Disetujui',
          message: `Peminjaman ${tx.equipment_name} (${tx.quantity} unit) telah disetujui.`,
          type: 'APPROVED',
        });
      } else {
        const reason = requireNonEmpty(rejection_reason, 'Alasan penolakan');
        await conn.query(
          "UPDATE borrowings SET status = 'REJECTED', rejection_reason = ?, admin_id = ? WHERE id = ?",
          [reason, adminUser.id, tx.id]
        );
        await notificationModel.create(conn, {
          userId: tx.user_id,
          borrowingId: tx.id,
          title: 'Pengajuan Ditolak',
          message: `Peminjaman ${tx.equipment_name} ditolak: ${reason}`,
          type: 'REJECTED',
        });
      }

      await conn.commit();
      return borrowingModel.findById(tx.id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async uploadBorrowPhoto(id, file, adminUser) {
    if (!file) {
      throw new AppError(400, 'Foto bukti kondisi awal (JPG/PNG) wajib diunggah');
    }
    const tx = await borrowingModel.findById(id);
    if (!tx) throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
    if (tx.status !== 'APPROVED') {
      throw new AppError(400, 'Serah terima hanya dapat dilakukan pada transaksi berstatus APPROVED');
    }

    const photoPath = `/uploads/${file.filename}`;
    await borrowingModel.updatePhotoBorrow(id, photoPath, adminUser.id);
    return borrowingModel.findById(id);
  },

  async uploadReturnPhoto(id, file, adminUser) {
    if (!file) {
      throw new AppError(400, 'Foto bukti kondisi akhir (JPG/PNG) wajib diunggah');
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [rows] = await conn.query('SELECT * FROM borrowings WHERE id = ? FOR UPDATE', [id]);
      if (rows.length === 0) {
        await conn.rollback();
        throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
      }

      const tx = rows[0];
      if (!['ACTIVE', 'OVERDUE'].includes(tx.status)) {
        await conn.rollback();
        throw new AppError(400, 'Pengembalian hanya dapat diproses untuk transaksi ACTIVE atau OVERDUE');
      }

      const photoPath = `/uploads/${file.filename}`;
      await conn.query(
        `UPDATE borrowings
         SET photo_return_path = ?, status = 'RETURNED', actual_return_date = CURDATE(), admin_id = ?
         WHERE id = ?`,
        [photoPath, adminUser.id, tx.id]
      );
      await conn.query(
        'UPDATE equipments SET available_stock = LEAST(total_stock, available_stock + ?) WHERE id = ?',
        [tx.quantity, tx.equipment_id]
      );

      await conn.commit();
      return borrowingModel.findById(tx.id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async removeHistory(id) {
    const tx = await borrowingModel.findById(id);
    if (!tx) throw new AppError(404, 'Transaksi peminjaman tidak ditemukan');
    if (['PENDING', 'APPROVED', 'ACTIVE', 'OVERDUE'].includes(tx.status)) {
      throw new AppError(409, 'Transaksi yang masih berjalan tidak dapat dihapus');
    }
    await borrowingModel.remove(id);
  },
};

module.exports = borrowingService;