const express = require('express');
const borrowingController = require('../controllers/borrowingController');
const authMiddleware = require('../middlewares/authMiddleware');
const rbacMiddleware = require('../middlewares/rbacMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/', authMiddleware, borrowingController.list);
router.get('/:id', authMiddleware, borrowingController.detail);
router.post('/', authMiddleware, rbacMiddleware('Mahasiswa'), borrowingController.create);
router.put('/:id', authMiddleware, rbacMiddleware('Mahasiswa'), borrowingController.updateOrCancelPending);
router.put('/:id/verify', authMiddleware, rbacMiddleware('Admin'), borrowingController.verify);
router.post('/:id/photo', authMiddleware, rbacMiddleware('Admin'), upload.single('photo'), borrowingController.uploadBorrowPhoto);
router.put('/:id/return', authMiddleware, rbacMiddleware('Admin'), upload.single('photo'), borrowingController.uploadReturnPhoto);
router.delete('/:id', authMiddleware, rbacMiddleware('Admin'), borrowingController.removeHistory);

module.exports = router;