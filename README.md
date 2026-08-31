# Hashnode — Developer-First Technical Publishing Platform

A full-stack, developer-centric publishing platform built with pure MERN (**MongoDB**, **Express.js**, **React.js**, and **Node.js**). Designed for technical writers who value Markdown-first editing, syntax-highlighted code execution blocks, topic organization, and focused reading experiences.

---

## ⚡ Architecture & Key Technical Decisions

- **Zero-Friction Database Fallback**: Connects to your standard MongoDB URI or Atlas cluster (`MONGODB_URI`). In local development where no MongoDB daemon is running, it automatically spins up an in-memory instance (`MongoMemoryServer`) so developers can test the entire stack immediately without configuring database clusters.
- **Slug Normalization & Collision Handling**: Uses an incremental collision resolution algorithm with accent stripping (`normalize('NFD')`) and hyphen collapse to guarantee clean, readable URLs (e.g. `/post/why-we-replaced-distributed-mutexes`).
- **Markdown & Syntax Highlighting**: Fenced code blocks (` ```javascript `, ` ```python `, etc.) are rendered through `react-markdown` + `react-syntax-highlighter` (Prism / VS Code dark theme) with per-block language tags and copy-to-clipboard actions.
- **Security & Authorization**: Passwords hashed with `bcryptjs` (salt rounds: 10). JWT tokens carry minimal stateless payloads (`{ id }`) validated through an Express `protect` middleware. Ownership checks for modifying and deleting articles are strictly enforced server-side.
- **Draft Privacy**: Drafts are completely excluded from public endpoints, search queries, tag feeds, and author profile feeds. Authors can preview their own drafts with a live badge.
- **Reading Time & Excerpt Engine**: Automatic word-count parsing (~200 wpm formula) and clean Markdown stripping to generate article previews when no explicit excerpt is supplied.

---

## 📁 Repository Structure

```
Hashnode/
├── client/                      # React (Vite) Single Page Application
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js         # Pre-configured Axios with JWT interceptors
│   │   ├── components/
│   │   │   ├── common/          # LoadingSpinner, ErrorMessage, Modal
│   │   │   ├── editor/          # MarkdownEditor (split/preview/toolbar), MarkdownPreview
│   │   │   ├── layout/          # Navbar, Footer, ProtectedRoute
│   │   │   └── post/            # PostCard, PostList, TagPill, ReadingTime
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state & persistent session validation
│   │   ├── hooks/
│   │   │   └── useAuth.js       # Hook for auth context consumption
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Private author studio (drafts + published)
│   │   │   ├── Feed.jsx         # Public feed with live title search & tag filters
│   │   │   ├── Login.jsx        # Authentication form with 1-click demo filler
│   │   │   ├── NotFound.jsx     # 404 handler
│   │   │   ├── PostDetail.jsx   # Full article reader + author bio card
│   │   │   ├── PostEditor.jsx   # Article creator & editor with live Markdown preview
│   │   │   ├── Profile.jsx      # Public author profile
│   │   │   ├── ProfileSettings.jsx # Profile customization settings
│   │   │   ├── TagPage.jsx      # Feed filtered to a specific tag
│   │   │   └── TagsIndex.jsx    # Catalog of all tags with post counts
│   │   ├── App.jsx              # Client router definition
│   │   ├── index.css            # Custom design tokens & editorial typography
│   │   └── main.jsx
│   ├── .env                     # Client environment variables
│   ├── package.json
│   └── vite.config.js           # Vite config with API proxy
│
├── server/                      # Express.js REST API
│   ├── config/
│   │   └── db.js                # MongoDB connection + in-memory auto-fallback
│   ├── controllers/
│   │   ├── authController.js    # Register, login, me
│   │   ├── postController.js    # CRUD, search, slug lookup, draft checks, mine
│   │   ├── tagController.js     # Tag directory aggregation & tag feed
│   │   └── userController.js    # Public profile and account settings
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   └── errorMiddleware.js   # 404 & unified error handling
│   ├── models/
│   │   ├── Post.js              # Post Mongoose schema & compound indexes
│   │   ├── Tag.js               # Tag Mongoose schema
│   │   └── User.js              # User schema with bcrypt pre-save hook
│   ├── routes/
│   │   ├── authRoutes.js        # /api/auth
│   │   ├── postRoutes.js        # /api/posts
│   │   ├── tagRoutes.js         # /api/tags
│   │   └── userRoutes.js        # /api/users
│   ├── utils/
│   │   ├── generateToken.js     # JWT signer
│   │   ├── readingTime.js       # Reading time & excerpt calculation
│   │   ├── seedHelper.js        # Sample engineering post seeder
│   │   └── slugify.js           # Unique slug generator
│   ├── .env                     # Server environment variables
│   ├── package.json
│   ├── seed.js                  # Standalone seeder runner
│   └── server.js                # Server entrypoint
│
└── package.json                 # Root workflow scripts
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 1. Installation
Install all dependencies for both client and server:
```bash
npm run install:all
```
*(Or navigate into `server/` and `client/` independently and run `npm install`)*

### 2. Environment Variables

**Server (`server/.env`):**
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/hashnode_dev
JWT_SECRET=super_secret_jwt_key_hashnode_9938174719283
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**Client (`client/.env`):**
```env
VITE_API_URL=/api
```

### 3. Database Seeding (Optional)
The server auto-seeds initial developer articles if the database is completely empty upon launch. You can also manually seed anytime:
```bash
npm run seed
```

**Pre-seeded Demo Accounts:**
- `elena@hashnode.dev` (Password: `password123`) — Systems Architect
- `marcus@hashnode.dev` (Password: `password123`) — Staff Backend Engineer
- `maya@hashnode.dev` (Password: `password123`) — Design Systems Lead

### 4. Running Development Servers

Start backend and frontend concurrently:
```bash
# Terminal 1: Backend API (Port 5000)
npm run dev:server

# Terminal 2: Frontend Client (Port 5173)
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create new account (`{ name, email, password }`) |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT (`{ email, password }`) |
| `GET` | `/api/auth/me` | Protected | Get current user's profile |

### Posts (`/api/posts`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/posts` | Public | List published posts (`?search=keyword&tag=slug`) |
| `GET` | `/api/posts/mine` | Protected | List all posts (drafts + published) for current user |
| `GET` | `/api/posts/:slug` | Public | Fetch article by slug (drafts restricted to author) |
| `POST` | `/api/posts` | Protected | Create a new post |
| `PUT` | `/api/posts/:id` | Protected (Owner) | Update post by ID (ownership enforced) |
| `DELETE` | `/api/posts/:id` | Protected (Owner) | Delete post by ID (ownership enforced) |

### Tags (`/api/tags`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/tags` | Public | List all tags with published post counts |
| `GET` | `/api/tags/:slug/posts` | Public | List published articles for a given tag |

### Users (`/api/users`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users/:id` | Public | Get public author profile and published articles |
| `PUT` | `/api/users/me` | Protected | Update logged-in user profile (`{ name, bio, avatarUrl }`) |

---

## 🔒 Security Best Practices
1. **Password Hashing**: Bcrypt salt generation with pre-save middleware. Passwords are never sent back in user response payloads (`select: false`).
2. **Server-Side Authorization**: Ownership is verified directly against `req.user._id` for any modification or deletion mutation.
3. **Draft Segregation**: Draft queries are isolated from public endpoints so unauthorized clients cannot access unpublished material.
4. **Input Sanitization**: Slugs, tags, and search inputs are normalized and escaped against regular expression injection.
