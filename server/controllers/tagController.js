const Tag = require('../models/Tag');
const Post = require('../models/Post');
const { slugify } = require('../utils/slugify');

// Helper to resolve tag names/slugs to Tag ObjectIds
const resolveTags = async (tagsInput) => {
  if (!tagsInput || !Array.isArray(tagsInput)) return [];

  const tagIds = [];
  for (let rawTag of tagsInput) {
    let name = '';
    if (typeof rawTag === 'string') {
      name = rawTag.trim();
    } else if (rawTag && typeof rawTag === 'object' && rawTag.name) {
      name = rawTag.name.trim();
    }

    if (!name) continue;

    const slug = slugify(name);
    if (!slug) continue;

    // Find existing or upsert
    let tag = await Tag.findOne({ slug });
    if (!tag) {
      tag = await Tag.create({
        name: name.toLowerCase(),
        slug,
      });
    }

    if (!tagIds.some((id) => id.toString() === tag._id.toString())) {
      tagIds.push(tag._id);
    }
  }

  return tagIds;
};

// @desc    Get all tags with post counts
// @route   GET /api/tags
// @access  Public
const getTags = async (req, res, next) => {
  try {
    const tags = await Tag.find().sort({ name: 1 });

    // Aggregate published post counts per tag
    const tagCounts = await Post.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    tagCounts.forEach((tc) => {
      countMap[tc._id.toString()] = tc.count;
    });

    const enrichedTags = tags.map((tag) => ({
      _id: tag._id,
      name: tag.name,
      slug: tag.slug,
      postCount: countMap[tag._id.toString()] || 0,
    }));

    // Sort by post count descending, then alphabetical
    enrichedTags.sort((a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name));

    res.status(200).json({
      success: true,
      tags: enrichedTags,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get published posts for a specific tag
// @route   GET /api/tags/:slug/posts
// @access  Public
const getPostsByTagSlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const tag = await Tag.findOne({ slug: slug.toLowerCase() });

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: `Tag '#${slug}' not found.`,
      });
    }

    const posts = await Post.find({
      tags: tag._id,
      status: 'published',
    })
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tag: {
        _id: tag._id,
        name: tag.name,
        slug: tag.slug,
        postCount: posts.length,
      },
      posts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  resolveTags,
  getTags,
  getPostsByTagSlug,
};
