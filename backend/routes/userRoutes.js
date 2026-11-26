const express = require('express');
const router = express.Router();
const { getUsers, assignGuide, deleteUser } = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Allow authenticated users to view users list (e.g. for guide assignment dropdowns, user directory)
router.get('/', verifyToken, getUsers);

// Admin-only operations
router.post('/assign-guide', verifyToken, requireRole('admin'), assignGuide);
router.delete('/:id', verifyToken, requireRole('admin'), deleteUser);

module.exports = router;
