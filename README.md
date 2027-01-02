# Nova Social — Instagram-Inspired Web App

A full-stack, Instagram-inspired social media application built with Next.js, TypeScript, Tailwind CSS and Prisma.

## Features

- User registration and login with hashed passwords (bcrypt) and JWT sessions
- User profiles with display name, bio, website, avatar and private-account option
- Posts with media, captions, locations, likes, comments, saved posts and hashtags
- Follow system with follow requests, plus block and restriction support
- Stories with story views, and reels
- Direct messaging with conversations
- Notifications
- Explore page, reels page, settings and an admin section
- Content reporting for moderation

## Tech Stack

- Next.js 14, React 18, TypeScript
- Tailwind CSS
- Prisma ORM with SQLite
- bcryptjs, jsonwebtoken / jose, Zod

## Run Locally

```bash
git clone https://github.com/hardeep022/Insta-clone-website-with-backend.git
cd Insta-clone-website-with-backend
npm install
```

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"
```

Then set up the database and start the dev server:

```bash
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Author

Developed by **Hardeep**
