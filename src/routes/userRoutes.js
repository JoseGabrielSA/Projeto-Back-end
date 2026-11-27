
const express = require('express');

const {
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  generateToken
} = require('../controllers/userController');

const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/token', generateToken);
router.post('/', createUser);
router.get('/:id', getUserById);
router.put('/:id', authMiddleware, updateUser);
router.delete('/:id', authMiddleware, deleteUser);

module.exports = router;
