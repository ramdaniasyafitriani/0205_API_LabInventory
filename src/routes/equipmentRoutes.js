const express = require('express');
const equipmentController = require('../controllers/equipmentController');
const authMiddleware = require('../middlewares/authMiddleware');
const rbacMiddleware = require('../middlewares/rbacMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/', authMiddleware, equipmentController.list);
router.get('/:id', authMiddleware, equipmentController.detail);
router.post('/', authMiddleware, rbacMiddleware('Admin'), upload.single('photo'), equipmentController.create);
router.put('/:id', authMiddleware, rbacMiddleware('Admin'), upload.single('photo'), equipmentController.update);
router.delete('/:id', authMiddleware, rbacMiddleware('Admin'), equipmentController.remove);

module.exports = router;