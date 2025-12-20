# Personal Website

A clean, minimal personal website built with Next.js, TypeScript, Tailwind CSS, and MDX.

## Features

- ⚡ **Fast** - Static generation for all pages
- 📱 **Responsive** - Mobile-first design
- 🌙 **Dark mode** - System preference + manual toggle
- 📝 **MDX Blog** - Write posts in Markdown with React components
- 🏷️ **Tags & Search** - Filter and search content
- 📊 **SEO** - Optimized meta tags, sitemap, and RSS feed
- ♿ **Accessible** - WCAG compliant with keyboard navigation

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/your-website.git
cd your-website

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Project Structure

```
├── content/
│   ├── blog/           # MDX blog posts
│   └── projects/       # MDX project pages
├── public/             # Static assets
├── src/
│   ├── app/            # Next.js App Router pages
│   ├── components/     # React components
│   └── lib/            # Utilities and content loaders
├── package.json
└── README.md
```

## Adding Content

### Adding a Blog Post

1. Create a new `.mdx` file in `content/blog/`:

```bash
touch content/blog/my-new-post.mdx
```

2. Add frontmatter and content:

```mdx
---
title: "My New Post"
date: "2024-12-19"
description: "A brief description of my post."
tags: ["Tag1", "Tag2"]
published: true
---

Your content here. You can use **Markdown** and React components.

## Heading

Regular paragraph text.

```javascript
// Code blocks are highlighted
const greeting = "Hello, world!";
```
```

3. Set `published: true` when ready to publish.

### Adding a Project

1. Create a new `.mdx` file in `content/projects/`:

```bash
touch content/projects/my-project.mdx
```

2. Add frontmatter and content:

```mdx
---
title: "My Project"
description: "A brief description of the project."
tags: ["React", "TypeScript"]
links:
  demo: "https://example.com"
  github: "https://github.com/user/repo"
featured: true
---

Project details and documentation here.
```

3. Set `featured: true` to show on the homepage.

## Customization

### Site Metadata

Edit `src/app/layout.tsx` to update:
- Site title and description
- Open Graph metadata
- Social links

### Styling

- Global styles: `src/app/globals.css`
- Tailwind config: `tailwind.config.ts`
- Component styles: Inline Tailwind classes

### Navigation

Edit `src/components/Navbar.tsx` to update navigation links.

### Footer

Edit `src/components/Footer.tsx` to update social links.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import the repository on [Vercel](https://vercel.com)
3. Deploy!

Vercel will automatically detect Next.js and configure the build settings.

### Environment Variables

Update the `baseUrl` in these files for your domain:
- `src/app/sitemap.ts`
- `src/app/rss.xml/route.ts`
- `src/app/robots.ts`

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tech Stack

- [Next.js 15](https://nextjs.org/) - React framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [MDX](https://mdxjs.com/) - Content authoring
- [next-mdx-remote](https://github.com/hashicorp/next-mdx-remote) - MDX rendering

## License

MIT License - feel free to use this for your own website!
