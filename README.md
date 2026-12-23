# Insta Lite Backend Project

A clean, modular RESTful backend API for an Instagram-like social media platform built with **Node.js**, **Express.js (v5)**, **MongoDB (Mongoose)**, and **JWT authentication**.

---

## Tech Stack

- **Runtime & Language:** Node.js (ES Modules), JavaScript
- **Framework:** Express.js (`^5.3.0`)
- **Database & ODM:** MongoDB with Mongoose (`^9.13.6`)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) stored in HTTP-only cookies (`cookie-parser`)
- **Password Hashing:** `bcryptjs`
- **File Uploads:** `multer` (local disk storage in `public/upload/`)
- **Logging & Config:** `morgan`, `dotenv`
- **Development:** `nodemon`

---

## Project Structure

```text
Insta Lite Backend Project/
├── public/
│   └── upload/                 # Local storage for uploaded post media (images/videos)
├── src/
│   ├── config/
│   │   ├── config.js           # Environment variable validation & frozen config export
│   │   └── db.js               # MongoDB connection helper
│   ├── controller/
│   │   ├── auth.controller.js  # Register & login request handlers
│   │   └── post.controller.js  # Post, comment, reply, and like request handlers
│   ├── middlewares/
│   │   └── auth.middleware.js  # JWT cookie verification middleware
│   ├── models/
│   │   ├── comment.model.js    # Comment & nested reply schema
│   │   ├── likes.model.js      # Post like schema
│   │   ├── post.model.js       # Post & media schema
│   │   └── user.model.js       # User schema with password hashing & comparison
│   ├── routes/
│   │   ├── auth.routes.js      # /api/auth/* routes
│   │   ├── index.routes.js     # Root /api router
│   │   └── post.routes.js      # /api/posts/* routes + Multer upload config
│   ├── utils/
│   │   └── auth.utils.js       # JWT sign & verify helpers
│   └── app.js                  # Express app setup, middlewares, static files, routes
├── .env.example                # Example environment variables
├── .gitignore
├── aicodebridge.md             # Auto-generated project structure overview
├── package.json
├── package-lock.json
└── server.js                   # Application entry point (DB connection + server listen)
```

---

## Getting Started

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas connection URI

### 2. Installation

```bash
git clone https://github.com/Omshihora32/insta-lite-backend-project.git
cd insta-lite-backend-project
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description | Required |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key used to sign and verify JWTs | Yes |
| `NODE_ENV` | `development` or `production` (controls `secure` cookie flag) | No |

> **Note:** `src/config/config.js` validates `MONGO_URI` and `JWT_SECRET` at startup and throws an error if either is missing.

### 4. Run the Server

```bash
# Development (with nodemon)
npm run dev
```

The server starts on **`http://localhost:3000`**.
Uploaded media files are served statically from `/upload/<filename>` (backed by `public/upload/`).

---

## Data Models

### `users` (`src/models/user.model.js`)
- `username` (`String`, required, unique, trimmed, lowercase)
- `email` (`String`, required, unique, trimmed, lowercase)
- `password` (`String`, required, trimmed — automatically hashed with `bcryptjs` on save)
- Instance method: `comparePassword(candidatePassword)`

### `posts` (`src/models/post.model.js`)
- `user` (`ObjectId` → `users`, required)
- `media` (`Array` of `{ url: String, mediaType: "image" | "video" }`)
- `caption` (`String`, trimmed, max 2200 characters)

### `comments` (`src/models/comment.model.js`)
- `user` (`ObjectId` → `users`, required)
- `post` (`ObjectId` → `posts`, required)
- `content` (`String`, trimmed, max 500 characters)
- `parentComment` (`ObjectId` → `comments`, default `null` for top-level comments)
- `timestamps` (`createdAt`, `updatedAt`)

### `likes` (`src/models/likes.model.js`)
- `user` (`ObjectId` → `users`, required)
- `post` (`ObjectId` → `posts`, required)
- `timestamps` (`createdAt`, `updatedAt`)

---

## API Reference

Base URL: `http://localhost:3000/api`

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`username`, `email`, `password`). Sets `token` HTTP-only cookie (`1h`). |
| `POST` | `/api/auth/login` | Public | Log in with `username` or `email` and `password`. Sets `token` HTTP-only cookie (`1h`). |

### Posts, Comments & Likes (`/api/posts`)

All `/api/posts` routes require authentication via the `token` cookie (`authenticate` middleware).

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/posts` | Private | Create a post (`multipart/form-data` with field `files` up to 10 files, plus optional `caption`). |
| `GET` | `/api/posts` | Private | Get all posts created by the currently logged-in user. |
| `GET` | `/api/posts/:userId` | Private | Get all posts of a specific user (populated with user `_id` and `username`). |
| `POST` | `/api/posts/comments/:postId` | Private | Add a top-level comment (`{ "content": "..." }`) to a post. |
| `POST` | `/api/posts/comments/:postId/:commentId` | Private | Add a reply (`{ "content": "..." }`) to an existing comment on a post. |
| `GET` | `/api/posts/comments/:postId` | Private | Get all top-level comments (`parentComment: null`) for a post. |
| `GET` | `/api/posts/comments/:postId/:commentId` | Private | Get all replies for a specific comment on a post. |
| `POST` | `/api/posts/likes/:postId` | Private | Toggle like/unlike on a post. |
