const express = require('express');
const router = express.Router();
const { getTags, getPostsByTagSlug } = require('../controllers/tagController');

router.get('/', getTags);
router.get('/:slug/posts', getPostsByTagSlug);

module.exports = router;
