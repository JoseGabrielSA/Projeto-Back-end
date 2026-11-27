
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getAllCategories,
  getCategoryById,
  searchCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

const router = express.Router();

router.get('/search', searchCategories);
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.post('/', authMiddleware, createCategory);
router.put('/:id', authMiddleware, updateCategory);
router.delete('/:id', authMiddleware, deleteCategory);

module.exports = router;
