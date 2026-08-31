const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Update current user profile
router.put('/me', protect, updateUserProfile);

// Public user profile by ID
router.get('/:id', getUserProfile);

module.exports = router;
