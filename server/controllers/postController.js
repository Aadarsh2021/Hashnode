const Post = require('../models/Post');
const Tag = require('../models/Tag');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createUniqueSlug } = require('../utils/slugify');
const { calculateReadingTime, generateExcerpt } = require('../utils/readingTime');
const { resolveTags } = require('./tagController');

// @desc    Get published posts for public feed (with search and tag filter)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const { search, tag } = req.query;

    const query = { status: 'published' };

    // Search by title (or excerpt/content match)
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.title = searchRegex;
    }

    // Filter by tag slug
    if (tag && tag.trim()) {
      const foundTag = await Tag.findOne({ slug: tag.toLowerCase().trim() });
      if (foundTag) {
        query.tags = foundTag._id;
      } else {
        // Tag doesn't exist, return empty array immediately
        return res.status(200).json({ success: true, count: 0, posts: [] });
      }
    }

    const posts = await Post.find(query)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single post by slug
// @route   GET /api/posts/:slug
// @access  Public (drafts accessible by author only)
const getPostBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const post = await Post.findOne({ slug: slug.toLowerCase() })
      .populate('author', 'name avatarUrl bio createdAt')
      .populate('tags', 'name slug');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Article not found.',
      });
    }

    // If post is a draft, verify if requester is the post's author
    if (post.status === 'draft') {
      let authorized = false;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const token = authHeader.split(' ')[1];
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          if (decoded && decoded.id.toString() === post.author._id.toString()) {
            authorized = true;
          }
        } catch {
          authorized = false;
        }
      }

      if (!authorized) {
        return res.status(404).json({
          success: false,
          message: 'Article not found.',
        });
      }
    }

    res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Protected
const createPost = async (req, res, next) => {
  try {
    const { title, content, tags, coverImage, status, excerpt } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Post title is required.',
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Post content is required.',
      });
    }

    const uniqueSlug = await createUniqueSlug(title, Post);
    const resolvedTagIds = await resolveTags(tags);
    const readingTime = calculateReadingTime(content);
    const postExcerpt = excerpt && excerpt.trim() ? excerpt.trim() : generateExcerpt(content);

    const post = await Post.create({
      title: title.trim(),
      slug: uniqueSlug,
      content,
      excerpt: postExcerpt,
      coverImage: coverImage ? coverImage.trim() : '',
      status: status === 'published' ? 'published' : 'draft',
      author: req.user._id,
      tags: resolvedTagIds,
      readingTime,
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug');

    res.status(201).json({
      success: true,
      post: populatedPost,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing post
// @route   PUT /api/posts/:id
// @access  Protected (Owner only)
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    // Enforce ownership check
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to edit this article.',
      });
    }

    const { title, content, tags, coverImage, status, excerpt } = req.body;

    if (title && title.trim() && title.trim() !== post.title) {
      post.title = title.trim();
      post.slug = await createUniqueSlug(post.title, Post, post._id);
    }

    if (content !== undefined) {
      post.content = content;
      post.readingTime = calculateReadingTime(content);
      if (!excerpt || !excerpt.trim()) {
        post.excerpt = generateExcerpt(content);
      }
    }

    if (excerpt !== undefined && excerpt.trim()) {
      post.excerpt = excerpt.trim();
    }

    if (coverImage !== undefined) {
      post.coverImage = coverImage ? coverImage.trim() : '';
    }

    if (status !== undefined) {
      post.status = status === 'published' ? 'published' : 'draft';
    }

    if (tags !== undefined) {
      post.tags = await resolveTags(tags);
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug');

    res.status(200).json({
      success: true,
      post: updatedPost,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Protected (Owner only)
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    // Enforce ownership check
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to delete this article.',
      });
    }

    await Post.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Article deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (drafts + published) for the current logged-in user
// @route   GET /api/posts/mine
// @access  Protected
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  getMyPosts,
};
