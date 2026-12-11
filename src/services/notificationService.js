const borrowingModel = require('../models/borrowingModel');
const notificationModel = require('../models/notificationModel');
const { AppError, sanitizeText } = require('../utils/validationHelper');

const notificationService = {
  async list(search, user) {
    await borrowingModel.markOverdue();
    const dueItems = await borrowingModel.findDueItems(user.id, user.role === 'Admin');

    for (const item of dueItems) {
      if (item.status === 'ACTIVE' && Number(item.days_left) === 1) {
        const exists = await notificationModel.hasTodayNotification(
          item.user_id,
          item.id,
          'REMINDER_H1'
        );
        if (!exists) {
          await notificationModel.create(null, {
            userId: item.user_id,
            borrowingId: item.id,
            title: 'Pengingat Jatuh Tempo (H-1)',
            message: `Pengembalian ${item.equipment_name} jatuh tempo besok (${item.return_date}).`,
            type: 'REMINDER_H1',
          });
        }
      }

      if (item.status === 'OVERDUE') {
        const exists = await notificationModel.hasTodayNotification(
          item.user_id,
          item.id,
          'OVERDUE'
        );
        if (!exists) {
          await notificationModel.create(null, {
            userId: item.user_id,
            borrowingId: item.id,
            title: 'Peringatan Terlambat (Overdue)',
            message: `Peminjaman ${item.equipment_name} melewati batas waktu (${item.return_date}). Segera kembalikan!`,
            type: 'OVERDUE',
          });
        }
      }
    }

    const pattern = `%${sanitizeText(search) || ''}%`;
    const items = await notificationModel.findByUser(user.id, pattern);
    const unreadCount = await notificationModel.countUnread(user.id);

    return {
      unread_count: unreadCount,
      items,
    };
  },

  async markAsRead(id, isRead, user) {
    const existing = await notificationModel.findByIdAndUser(id, user.id);
    if (!existing) {
      throw new AppError(404, 'Notifikasi tidak ditemukan');
    }
    const nextRead = isRead !== undefined ? Boolean(isRead) : true;
    await notificationModel.updateReadStatus(id, nextRead);
    return notificationModel.findByIdAndUser(id, user.id);
  },

  async remove(id, user) {
    const deleted = await notificationModel.removeByIdAndUser(id, user.id);
    if (deleted === 0) {
      throw new AppError(404, 'Notifikasi tidak ditemukan');
    }
  },
};

module.exports = notificationService;