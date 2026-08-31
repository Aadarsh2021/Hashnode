const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Get public profile of a user by ID and their published posts
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('name bio avatarUrl createdAt');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Author profile not found.',
      });
    }

    const posts = await Post.find({
      author: user._id,
      status: 'published',
    })
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
        totalArticles: posts.length,
      },
      posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current logged-in user profile
// @route   PUT /api/users/me
// @access  Protected
const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, bio, avatarUrl } = req.body;

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    if (avatarUrl !== undefined) {
      user.avatarUrl = avatarUrl.trim();
    }

    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};
