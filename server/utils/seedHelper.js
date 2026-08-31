const User = require('../models/User');
const Tag = require('../models/Tag');
const Post = require('../models/Post');
const { slugify, createUniqueSlug } = require('./slugify');
const { calculateReadingTime, generateExcerpt } = require('./readingTime');

const seedInitialData = async () => {
  // Clear any existing posts/tags/users if re-seeding
  await User.deleteMany({});
  await Tag.deleteMany({});
  await Post.deleteMany({});

  // 1. Authors with distinct tones and lengths
  const elena = await User.create({
    name: 'Elena Rostova',
    email: 'elena@hashnode.dev',
    password: 'password123',
    bio: 'Staff engineer. Writing about distributed consensus, transactions, and MongoDB failure modes.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  });

  const marcus = await User.create({
    name: 'Marcus Chen',
    email: 'marcus@hashnode.dev',
    password: 'password123',
    bio: 'Backend @ fintech. Go & Node. Tabs over spaces.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  });

  const maya = await User.create({
    name: 'Maya Lin',
    email: 'maya@hashnode.dev',
    password: 'password123',
    bio: 'Design systems lead. Exploring fluid typography, rendering pipelines, and zero-runtime CSS.',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  });

  const alex = await User.create({
    name: 'Alex Rivera',
    email: 'alex@hashnode.dev',
    password: 'password123',
    bio: 'Senior full-stack dev. Pragmatic code, minimal abstractions.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  });

  // 2. Core technology tags
  const tagNames = [
    'nodejs',
    'mongodb',
    'react',
    'architecture',
    'performance',
    'javascript',
    'database',
    'css',
    'debugging',
  ];

  const tagMap = {};
  for (const name of tagNames) {
    const tag = await Tag.create({ name, slug: slugify(name) });
    tagMap[name] = tag._id;
  }

  // 3. Articles with realistic date spreads, varied structures, and selective cover images
  const now = Date.now();
  const dayMs = 86400000;

  const rawArticles = [
    {
      title: 'Why We Replaced Our Distributed Mutex with MongoDB Optimistic Concurrency',
      author: elena._id,
      status: 'published',
      coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80',
      tags: [tagMap['mongodb'], tagMap['architecture'], tagMap['database']],
      daysAgoCreated: 34,
      daysAgoUpdated: 31, // Edited 3 days later to fix benchmark table
      content: `When scaling out transactional workloads across multi-region stateless workers, engineers instinctively reach for Redis-backed distributed locks (like Redlock) to guard shared state.

Last quarter, after analyzing our telemetry under high concurrency spikes (15k ops/sec), we noticed our distributed lock contention accounted for **42% of tail latency**.

Here is why and how we completely eliminated external lock brokers using MongoDB versioned documents and native conditional atomic operations.

---

### The Problem with Distributed Mutexes

Distributed locks suffer from three fundamental production failure modes:
1. **Network Partition Split-Brain**: Clock drift or GC pauses causing lease expirations while the worker is still actively executing.
2. **Double Latency Penalty**: Round-trip to Redis to acquire, then round-trip to MongoDB to update, then round-trip to Redis to release.
3. **Deadlocks on Unhandled Crashes**: A container that segfaults or loses networking right after acquiring a 30-second lock stalls every downstream consumer.

### The Solution: Versioned Documents (OCC)

Instead of locking before modifying, we execute optimistic concurrency control by embedding a \`version\` field in our document schema:

\`\`\`javascript
// models/AccountLedger.js
const accountLedgerSchema = new mongoose.Schema({
  accountId: { type: String, required: true, index: true },
  balanceCents: { type: Number, required: true },
  version: { type: Number, default: 1 },
  lastProcessedBatch: { type: String }
}, { timestamps: true });
\`\`\`

### Atomic Compare-and-Swap with Mongoose

Whenever our worker processes a credit/debit batch, it executes an atomic \`findOneAndUpdate\` requiring exact version matching:

\`\`\`javascript
async function executeLedgerMutation(accountId, amountChange, batchId, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const current = await AccountLedger.findOne({ accountId });
    if (!current) throw new Error('Ledger record missing');

    const updated = await AccountLedger.findOneAndUpdate(
      {
        accountId: accountId,
        version: current.version // CAS condition
      },
      {
        $inc: { balanceCents: amountChange, version: 1 },
        $set: { lastProcessedBatch: batchId }
      },
      { new: true }
    );

    if (updated) {
      return updated; // Atomic success without any external lock broker
    }

    // Exponential backoff with jitter on contention
    const jitter = Math.floor(Math.random() * 50) + 10;
    await new Promise((resolve) => setTimeout(resolve, attempt * jitter));
  }

  throw new Error('Ledger mutation aborted due to contention exhaustion');
}
\`\`\`

### Benchmark Results

\`\`\`bash
Metric                    Redis Mutex     MongoDB OCC
---------------------------------------------------------
P50 Latency               28.4 ms         11.2 ms
P99 Latency               184.0 ms        32.8 ms
Failed Mutex Abandons     0.04%           0.00%
Infrastructure Cost       $$$ (Redis)     $0 (Native)
\`\`\`

By leaning into MongoDB's document-level atomicity, our codebase dropped 400 lines of orchestration boilerplate while cutting our tail latency by more than 5x.`,
    },
    {
      title: 'A 2 AM Post-Mortem: Why Unhandled Promises Kept Leaking Node.js Memory',
      author: marcus._id,
      status: 'published',
      coverImage: '', // No cover image — typical quick engineering post-mortem
      tags: [tagMap['nodejs'], tagMap['debugging'], tagMap['performance']],
      daysAgoCreated: 21,
      daysAgoUpdated: 21,
      content: `Last Tuesday our primary ingestion pods started getting killed by Kubernetes OOM (Exit Code 137) every ~4 hours. The memory graph had the textbook steady 45-degree slope.

After grabbing a heap snapshot via \`--inspect\` and comparing objects in Chrome DevTools, we found hundreds of thousands of detached Promise objects pinned in the root scope.

### The Culprit

Someone had refactored our batch logger to fire-and-forget telemetry events:

\`\`\`javascript
// DON'T DO THIS
function recordMetrics(event) {
  sendToTelemetryServer(event).catch(() => {
    // silently ignored
  });
}
\`\`\`

When the internal telemetry endpoint experienced network degradation, the HTTP socket pool backed up. Because the promises were floating without awaiting or proper queue cleanup, the V8 closure scope held references to the full \`event\` payload in memory indefinitely.

### The Fix

1. Always bind async background tasks to a bounded queue (e.g. \`p-queue\` or a fixed-size ring buffer).
2. Set explicit socket request timeouts on your telemetry HTTP clients so hanging sockets reject and get garbage-collected within 2000ms.
3. Add process-level telemetry logging for rejected promises instead of silent catch handlers.`,
    },
    {
      title: 'Notes on Fluid Typography and Semantic Tokens in Pure Modern CSS',
      author: maya._id,
      status: 'published',
      coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
      tags: [tagMap['css'], tagMap['react']],
      daysAgoCreated: 12,
      daysAgoUpdated: 12,
      content: `I've been removing runtime CSS-in-JS libraries from our frontend repositories over the past two quarters. Between modern CSS custom properties, container queries, and clamp-based fluid scales, the need for JavaScript-calculated layouts is largely gone.

### The Semantic Token Approach

Instead of scattering utility color names like \`#2563eb\` or \`gray-800\` throughout components, group tokens by purpose:

\`\`\`css
:root {
  --surface-base: #090d16;
  --surface-card: #0e1526;
  --ink-heading: #f8fafc;
  --ink-body: #cbd5e1;
  --border-subtle: rgba(255, 255, 255, 0.08);

  /* Fluid typography formula */
  --font-article-title: clamp(1.85rem, 1.4rem + 1.8vw, 2.75rem);
  --font-article-body: clamp(1.05rem, 1rem + 0.2vw, 1.18rem);
}
\`\`\`

### Why Fluid Font Sizes Matter for Long-Form Reading

Fixed \`rem\` headings either look giant on mobile or small on 4K displays. Using \`clamp()\` on line-height and font-size eliminates the need for 5 different breakpoint media queries.`,
    },
    {
      title: 'Quick Tip: Safe JSON Parsing in Node Streams without Memory Blowups',
      author: alex._id,
      status: 'published',
      coverImage: '', // Text-only quick tip
      tags: [tagMap['nodejs'], tagMap['javascript']],
      daysAgoCreated: 4,
      daysAgoUpdated: 4,
      content: `If you're processing large newline-delimited JSON (NDJSON) files from S3 or disk, avoid reading the whole file into a string buffer and calling \`split('\\n')\`.

Use the built-in \`readline\` module hooked directly into the readable stream:

\`\`\`javascript
const fs = require('fs');
const readline = require('readline');

async function processNdjson(filePath) {
  const fileStream = fs.createReadStream(filePath, { encoding: 'utf-8' });
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (!line.trim()) continue;
    try {
      const entry = JSON.parse(line);
      await handleRecord(entry);
    } catch (err) {
      console.warn('Skipping malformed line:', err.message);
    }
  }
}
\`\`\`

Memory stays constant at around 15MB even if the file is 80GB.`,
    },
    {
      title: 'Drafting Notes: Practical Compound Index Strategies for Multi-Tenant Mongo',
      author: elena._id,
      status: 'draft',
      coverImage: '',
      tags: [tagMap['mongodb'], tagMap['database']],
      daysAgoCreated: 2,
      daysAgoUpdated: 2,
      content: `Drafting internal guidelines on indexing:
- Equality, Sort, Range (ESR rule)
- Why index order matters when querying by tenantId + status + createdAt
- Sparse indexes vs partial indexes for deleted records`,
    },
  ];

  for (const art of rawArticles) {
    const slug = await createUniqueSlug(art.title, Post);
    const readingTime = calculateReadingTime(art.content);
    const excerpt = generateExcerpt(art.content);

    const createdAtDate = new Date(now - art.daysAgoCreated * dayMs);
    const updatedAtDate = new Date(now - art.daysAgoUpdated * dayMs);

    const postDoc = new Post({
      title: art.title,
      slug,
      content: art.content,
      excerpt,
      coverImage: art.coverImage,
      status: art.status,
      author: art.author,
      tags: art.tags,
      readingTime,
    });

    // Explicitly set timestamps to simulate real historical activity
    postDoc.createdAt = createdAtDate;
    postDoc.updatedAt = updatedAtDate;

    await postDoc.save({ timestamps: false });
  }

  console.log(`[SeedHelper] Populated ${rawArticles.length} authentic posts with natural date spreads.`);
};

module.exports = { seedInitialData };
