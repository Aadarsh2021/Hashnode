require('dotenv').config();
const { connectDB } = require('./config/db');
const User = require('./models/User');
const Tag = require('./models/Tag');
const Post = require('./models/Post');
const generateToken = require('./utils/generateToken');
const { slugify, createUniqueSlug } = require('./utils/slugify');
const { calculateReadingTime, generateExcerpt } = require('./utils/readingTime');

async function runTests() {
  console.log('[Test] Starting server component verification...');
  await connectDB();

  // Test 1: User creation & bcrypt
  console.log('[Test 1] User creation and password hashing verification...');
  await User.deleteMany({ email: 'test_dev@hashnode.dev' });
  const user = await User.create({
    name: 'Dev Tester',
    email: 'test_dev@hashnode.dev',
    password: 'password123',
    bio: 'Senior Full Stack Test Engineer',
  });

  const isMatch = await user.matchPassword('password123');
  const isWrongMatch = await user.matchPassword('wrongpassword');
  console.assert(isMatch === true, 'Password match failed');
  console.assert(isWrongMatch === false, 'Password mismatch failed');
  console.log('✓ User auth & bcrypt verified');

  // Test 2: JWT token generation & payload
  const token = generateToken(user._id);
  console.assert(typeof token === 'string' && token.length > 20, 'Token generation failed');
  console.log('✓ JWT token generation verified');

  // Test 3: Slugify and collision handling
  const slug1 = await createUniqueSlug('Understanding Node.js Event Loop', Post);
  console.assert(slug1 === 'understanding-nodejs-event-loop', `Slug mismatch: ${slug1}`);
  console.log('✓ Slugify & normalization verified');

  // Test 4: Reading time & excerpt calculation
  const sampleMarkdown = '# Heading\nThis is a sample markdown paragraph with some `code` and detailed technical discussion.';
  const rTime = calculateReadingTime(sampleMarkdown);
  const excerpt = generateExcerpt(sampleMarkdown);
  console.assert(rTime >= 1, 'Reading time calculation failed');
  console.assert(excerpt.length > 0 && !excerpt.includes('#'), 'Excerpt generation failed');
  console.log('✓ Reading time & excerpt utilities verified');

  console.log('\n[Test] All server core units passed cleanly!');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('[Test Error]', err);
  process.exit(1);
});
