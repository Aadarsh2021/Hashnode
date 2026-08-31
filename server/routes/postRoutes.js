const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  getMyPosts,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

// Public feed route & creation route
router.route('/').get(getPosts).post(protect, createPost);

// Current user's posts (drafts + published) - must come before /:slug
router.get('/mine', protect, getMyPosts);

// Single post lookup by slug
router.get('/:slug', getPostBySlug);

// Update and Delete by ID
router.route('/:id').put(protect, updatePost).delete(protect, deletePost);

module.exports = router;
