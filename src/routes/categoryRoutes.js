const express = require('express');
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middlewares/authMiddleware');
const rbacMiddleware = require('../middlewares/rbacMiddleware');

const router = express.Router();

router.get('/', authMiddleware, categoryController.list);
router.post('/', authMiddleware, rbacMiddleware('Admin'), categoryController.create);
router.put('/:id', authMiddleware, rbacMiddleware('Admin'), categoryController.update);
router.delete('/:id', authMiddleware, rbacMiddleware('Admin'), categoryController.remove);

module.exports = router;