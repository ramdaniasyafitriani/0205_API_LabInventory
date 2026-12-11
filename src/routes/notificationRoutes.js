const express = require('express');
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, notificationController.list);
router.patch('/:id', authMiddleware, notificationController.markAsRead);
router.delete('/:id', authMiddleware, notificationController.remove);

module.exports = router;