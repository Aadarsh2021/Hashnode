const crypto = require('crypto');

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD') // normalize accents
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '') // remove invalid chars
    .replace(/[\s_]+/g, '-') // collapse spaces and underscores to hyphens
    .replace(/-+/g, '-') // collapse duplicate hyphens
    .replace(/^-+|-+$/g, ''); // trim leading/trailing hyphens
};

const createUniqueSlug = async (title, Model, currentId = null) => {
  let baseSlug = slugify(title);
  if (!baseSlug) {
    baseSlug = `post-${crypto.randomBytes(3).toString('hex')}`;
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await Model.findOne({ slug });
    if (!existing || (currentId && existing._id.toString() === currentId.toString())) {
      return slug;
    }
    // Append incremental counter or short hash
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

module.exports = {
  slugify,
  createUniqueSlug,
};
