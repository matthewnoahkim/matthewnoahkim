# Personal Website

A simple personal website built with Next.js.

## Running Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Adding Content

### Blog Posts

Create a new `.mdx` file in `content/blog/`:

```mdx
---
title: "Post Title"
date: "2024-12-19"
description: "A short description."
tags: ["Tag1", "Tag2"]
published: true
---

Your content here in Markdown.
```

### Projects

Create a new `.mdx` file in `content/projects/`:

```mdx
---
title: "Project Name"
description: "What it does."
tags: ["Tag1"]
links:
  demo: "https://..."
  github: "https://..."
featured: true
---

Project details here.
```

Set `featured: true` to show on homepage.

## Deploying

Push to GitHub and connect to Vercel. It will auto-deploy.

## Structure

```
content/
  blog/       # blog posts (mdx)
  projects/   # projects (mdx)
src/
  app/        # pages
  lib/        # utilities
```
