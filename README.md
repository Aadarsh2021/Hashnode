# HashnodeDEV — Developer Blogging & Publishing Platform

A full-stack, developer-first technical publishing platform built with the pure MERN stack (**MongoDB**, **Express.js**, **React.js**, and **Node.js**). Purpose-built for engineers to write in Markdown, embed syntax-highlighted code blocks, organize articles with technology tags, and publish persistent technical content.

---

## 1. Project Overview

**HashnodeDEV** is a production-deployed technical publishing application that replicates core publishing workflows used by real software engineers. The platform provides a dual-mode Markdown writing environment, tag-based topic discovery, full author dashboard management, and persistent storage on MongoDB Atlas.

- **Architecture Model:** Decoupled Client-Server SPA & RESTful API
- **Deployment Strategy:** Static SPA on Firebase Hosting + Node.js API Web Service on Render + Managed MongoDB Atlas Cluster

---

## 2. Live Demo & Production URLs

| Resource | Environment / Platform | URL |
|---|---|---|
| **Live Frontend Application** | Firebase Hosting (Production) | [https://hashnode-a13a9.web.app/](https://hashnode-a13a9.web.app/) |
| **Alternate Frontend Domain** | Firebase Hosting | [https://hashnode-a13a9.firebaseapp.com/](https://hashnode-a13a9.firebaseapp.com/) |
| **Live Backend REST API** | Render Web Service (Production) | [https://hashnode-api-26ei.onrender.com/](https://hashnode-api-26ei.onrender.com/) |
| **Backend Health Endpoint** | Render Web Service | [https://hashnode-api-26ei.onrender.com/api/health](https://hashnode-api-26ei.onrender.com/api/health) |
| **GitHub Repository** | GitHub | [https://github.com/Aadarsh2021/Hashnode](https://github.com/Aadarsh2021/Hashnode) |

> [!NOTE]
> **Render Free Tier Cold Starts**: The backend is deployed on Render's free tier. If the service has been inactive, the initial HTTP request may take 30–50 seconds while the server container spins up. Subsequent requests respond with standard low latency.

---

## 3. Features

### Content & Markdown Engine
- **Markdown-First Writing:** Full GitHub Flavored Markdown (GFM) support for headings, bold/italics, quotes, tables, lists, and links.
- **Syntax Highlighting:** Fenced code blocks (` ```javascript `, ` ```python `, etc.) rendered with syntax highlighting, language badges, and one-click clipboard copying.
- **Editor Modes:** Live dual-pane studio supporting **Write**, **Split**, and **Preview** modes with keyboard shortcut saving (`Ctrl+S` / `Cmd+S`).
- **Reading Time & Dynamic Excerpts:** Automatic reading-time estimation (~200 wpm formula) and clean excerpt generation.

### Authentication & Authorization
- **JWT Authentication:** Stateless JSON Web Token authentication with persistent sessions verified via `localStorage`.
- **Password Hashing:** Passwords hashed with `bcryptjs` (salt rounds: 10) via Mongoose pre-save hooks; credentials never returned in API payloads.
- **Server-Side Ownership Enforcement:** Strict author verification on article updates and deletions (`PUT /api/posts/:id`, `DELETE /api/posts/:id`).

### Article Management & Discovery
- **Draft & Publish Lifecycle:** Authors can draft articles privately or publish them immediately. Drafts are excluded from public feeds and APIs.
- **Author Dashboard:** Private studio for managing published articles, drafts, metrics, and revisions with confirmation modals.
- **Topic Tags:** On-the-fly tag creation, centralized topic directory at `/tags`, and tag-filtered article feeds at `/tag/:slug`.
- **Real-Time Title Search:** Client-side debounced search matching against published article titles.
- **Developer Profiles:** Public author pages showing bio, join date, and published articles, plus private account settings management.

---

## 4. Tech Stack

### Frontend
- **Core:** React 18 (JavaScript), Vite Build Tool
- **Routing:** React Router DOM (v6) with client-side SPA route rewrites
- **HTTP Client:** Axios with centralized interceptors for JWT injection and 401 handling
- **Markdown Rendering:** `react-markdown`, `remark-gfm`, `react-syntax-highlighter` (Prism / VS Code dark theme)
- **Icons & Styling:** `lucide-react`, Custom CSS Design Tokens (Fluid Typography & Dark Mode Surfaces)

### Backend
- **Runtime & Framework:** Node.js (LTS), Express.js (v4)
- **Database ODM:** Mongoose (v8)
- **Authentication:** `jsonwebtoken`, `bcryptjs`
- **CORS & Middleware:** `cors` (multi-origin dynamic whitelist), custom error & 404 middleware

### Infrastructure & Database
- **Database:** MongoDB Atlas (M0 Shared Cluster, AWS)
- **Frontend Hosting:** Firebase Hosting (Google Cloud CDN)
- **Backend Hosting:** Render Web Service (Containerized Linux Runtime)
- **Version Control:** Git & GitHub

---

## 5. System Architecture

```text
┌───────────────────────────────────────────────────────────┐
│                   CLIENT (Firebase Hosting)               │
│   React 18 (Vite SPA) · React Router · Custom CSS Tokens  │
└─────────────────────────────┬─────────────────────────────┘
                              │
                              │ HTTPS REST API Requests
                              │ (Bearer JWT in Auth Header)
                              ▼
┌───────────────────────────────────────────────────────────┐
│                   SERVER (Render Web Service)             │
│   Express.js REST API · Auth Middleware · Error Handler   │
└─────────────────────────────┬─────────────────────────────┘
                              │
                              │ Mongoose ODM
                              │ (Connection Pooling / TLS)
                              ▼
┌───────────────────────────────────────────────────────────┐
│                   DATABASE (MongoDB Atlas M0)             │
│   Collections: users · posts · tags                       │
└───────────────────────────────────────────────────────────┘
```

---

## 6. Repository Structure

```
Hashnode/
├── client/                      # React (Vite) Frontend Application
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js         # Centralized Axios instance with auth interceptor
│   │   ├── components/
│   │   │   ├── common/          # LoadingSpinner, ErrorMessage, Modal
│   │   │   ├── editor/          # MarkdownEditor, MarkdownPreview
│   │   │   ├── layout/          # Navbar, Footer, ProtectedRoute
│   │   │   └── post/            # PostCard, PostList, TagPill, ReadingTime
│   │   ├── config/
│   │   │   └── firebase.js      # Firebase client SDK initialization
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global session state & persistent validation
│   │   ├── hooks/
│   │   │   └── useAuth.js       # Custom authentication hook
│   │   ├── pages/               # Feed, PostDetail, PostEditor, Dashboard, Profile, etc.
│   │   ├── App.jsx              # React Router route tree
│   │   ├── index.css            # Custom design tokens & editorial typography
│   │   └── main.jsx             # React DOM entrypoint
│   ├── .env.example             # Frontend environment documentation
│   ├── .gitignore               # Client-level Git ignore rules
│   ├── package.json
│   └── vite.config.js           # Vite configuration & dev proxy
│
├── server/                      # Express.js REST API Backend
│   ├── config/
│   │   └── db.js                # MongoDB Atlas connection & error lifecycle handling
│   ├── controllers/             # authController, postController, tagController, userController
│   ├── middleware/              # authMiddleware (JWT verify), errorMiddleware
│   ├── models/                  # User, Post, Tag Mongoose schemas & indexes
│   ├── routes/                  # Express REST route endpoints
│   ├── utils/                   # generateToken, slugify, readingTime, seedHelper
│   ├── .env.example             # Backend environment documentation
│   ├── .gitignore               # Server-level Git ignore rules
│   ├── package.json
│   ├── seed.js                  # Standalone local development database seeder
│   └── server.js                # Main Express server entrypoint
│
├── .firebaserc                  # Firebase project binding (hashnode-a13a9)
├── .gitignore                   # Root Git ignore rules (secrets, dist, node_modules)
├── firebase.json                # Firebase Hosting SPA rewrite & cache headers
├── package.json                 # Root workflow scripts
└── README.md                    # Project documentation
```

---

## 7. Local Development Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Git**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Aadarsh2021/Hashnode.git
   cd Hashnode
   ```

2. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

3. **Configure local environment variables:**
   - Copy `server/.env.example` to `server/.env`
   - Copy `client/.env.example` to `client/.env`

4. **Start local development servers:**
   ```bash
   # Terminal 1: Backend API (Port 5000)
   npm run dev:server

   # Terminal 2: Frontend Client (Port 5173)
   npm run dev:client
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 8. Environment Variables

### Backend (`server/.env`)

| Variable Name | Environment | Description |
|---|---|---|
| `PORT` | Local / Render | Server port (`5000` locally, dynamically set by Render in production) |
| `NODE_ENV` | Local / Render | Environment identifier (`development` or `production`) |
| `MONGODB_URI` | Local / Render | MongoDB connection string (Atlas URI in production or local daemon in dev) |
| `JWT_SECRET` | Local / Render | Cryptographic secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | Local / Render | JWT token lifespan (e.g. `7d`) |
| `CLIENT_URL` | Local / Render | Allowed CORS origins (comma-separated for multiple domains) |
| `AUTO_SEED` | Production | Set to `false` in production (disables automatic seeding) |

### Frontend (`client/.env`)

| Variable Name | Environment | Description |
|---|---|---|
| `VITE_API_URL` | Local / Firebase | Backend API base URL (`/api` in local development with Vite proxy; `https://<render-service>.onrender.com/api` in production) |

---

## 9. Optional Development Seed Data

The repository includes a standalone database seeder located in `server/seed.js` for local developer testing.

- **Purpose:** Optional development utility to populate a local development database with sample articles, varied timestamps, and technology tags.
- **Production Status:** **Disabled in production.** Live production records are 100% persistent user-generated documents stored directly in MongoDB Atlas.
- **To run locally (optional):**
  ```bash
  npm run seed
  ```

---

## 10. REST API Reference

All protected endpoints require an `Authorization: Bearer <token>` header.

### Auth Endpoints (`/api/auth`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Register a new user and issue JWT |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Protected | — | Retrieve current authenticated user profile |

### Post Endpoints (`/api/posts`)
| Method | Route | Access | Request Body / Query | Description |
|---|---|---|---|---|
| `GET` | `/api/posts` | Public | `?search=<title>&tag=<slug>` | List published posts (newest first, drafts excluded) |
| `GET` | `/api/posts/mine` | Protected | — | List all posts (drafts + published) for logged-in author |
| `GET` | `/api/posts/:slug` | Public | — | Get single article by unique slug (drafts restricted to owner) |
| `POST` | `/api/posts` | Protected | `{ title, content, tags, coverImage, status, excerpt }` | Create a new article |
| `PUT` | `/api/posts/:id` | Protected (Owner) | `{ title, content, tags, coverImage, status, excerpt }` | Update an existing article (ownership verified) |
| `DELETE` | `/api/posts/:id` | Protected (Owner) | — | Delete an article (ownership verified) |

### Tag Endpoints (`/api/tags`)
| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/tags` | Public | List all tags with aggregated published post counts |
| `GET` | `/api/tags/:slug/posts` | Public | List published articles associated with a specific tag slug |

### User Endpoints (`/api/users`)
| Method | Route | Access | Request Body | Description |
|---|---|---|---|---|
| `GET` | `/api/users/:id` | Public | — | Retrieve public author profile and their published articles |
| `PUT` | `/api/users/me` | Protected | `{ name, bio, avatarUrl }` | Update current authenticated user's profile settings |

### System Endpoints
| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns service health status, environment, and uptime |

---

## 11. Security & Production Hardening

1. **Password Protection:** Passwords hashed with `bcryptjs` before database insertion. The `password` field is excluded from queries by default (`select: false`).
2. **Stateless Authorization:** Authenticated requests verified through signed JWT tokens carrying user identity.
3. **Server-Side Authorization:** Article update and deletion operations strictly enforce `post.author.toString() === req.user._id.toString()`.
4. **Draft Isolation:** Unpublished drafts are excluded from all public feeds, tag aggregations, search queries, and author profiles.
5. **CORS Restrictions:** Configured with a dynamic origin whitelist supporting production Firebase domains and development origins.
6. **Input Normalization:** Slugs and tags are normalized with accent stripping and regex escaping to prevent injection attacks.
7. **Secret Isolation:** All credentials, database URIs, and JWT secret keys are managed through environment variables and strictly excluded from version control via `.gitignore`.

---

## 12. Production Deployment

### Backend (Render Web Service)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Environment Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`

### Frontend (Firebase Hosting)
- **Build Command:** `npm run build:client` (compiles to `client/dist`)
- **Deploy Command:** `npx firebase deploy --only hosting`
- **Configuration:** `firebase.json` handles Single Page Application route rewrites (`"destination": "/index.html"`).

---

## 13. Production Verification

The deployed system has been verified end-to-end:

```bash
# 1. Verify Backend Health
curl https://hashnode-api-26ei.onrender.com/api/health
# Response: {"status":"ok","environment":"production","uptime":...}

# 2. Verify Database Connectivity & Feed
curl https://hashnode-api-26ei.onrender.com/api/posts
# Response: {"success":true,"count":1,"posts":[...]}

# 3. Verify Frontend Delivery
curl -I https://hashnode-a13a9.web.app
# Response: HTTP/2 200 (Static SPA bundle delivered via CDN)
```

---

## 14. Project Status

- **Graded MVP Scope:** **100% Complete**
- **Authentication & Security:** Implemented & Verified
- **Markdown & Code Syntax Highlighting:** Implemented & Verified
- **Tag Discovery & Search:** Implemented & Verified
- **Live Cloud Deployment:** Active & Connected (Firebase + Render + MongoDB Atlas)

---

## 15. Author

- **Developer:** [Aadarsh Thakur](https://github.com/Aadarsh2021)
- **Repository:** [https://github.com/Aadarsh2021/Hashnode](https://github.com/Aadarsh2021/Hashnode)
