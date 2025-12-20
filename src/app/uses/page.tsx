import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Uses',
  description: 'Tools, software, and gear I use daily.',
};

const categories = [
  {
    name: 'Development',
    items: [
      { name: 'VS Code', description: 'My primary code editor with a minimal setup.' },
      { name: 'Warp', description: 'Modern terminal with AI features.' },
      { name: 'GitHub', description: 'Version control and collaboration.' },
      { name: 'Vercel', description: 'Deployment platform for frontend projects.' },
      { name: 'Docker', description: 'Container platform for development and production.' },
    ],
  },
  {
    name: 'Design',
    items: [
      { name: 'Figma', description: 'UI design and prototyping.' },
      { name: 'Excalidraw', description: 'Quick diagrams and sketches.' },
    ],
  },
  {
    name: 'Productivity',
    items: [
      { name: 'Notion', description: 'Notes, docs, and project management.' },
      { name: 'Linear', description: 'Issue tracking and project management.' },
      { name: 'Raycast', description: 'Launcher and productivity tool for macOS.' },
      { name: 'Arc', description: 'My browser of choice.' },
    ],
  },
  {
    name: 'Hardware',
    items: [
      { name: 'MacBook Pro 14"', description: 'M3 Pro, my main machine.' },
      { name: 'LG 27" 4K Monitor', description: 'External display for productivity.' },
      { name: 'Keychron K2', description: 'Mechanical keyboard with brown switches.' },
      { name: 'Logitech MX Master 3', description: 'Ergonomic mouse.' },
    ],
  },
];

export default function UsesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <header className="mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
          Uses
        </h1>
        <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">
          Tools, software, and gear I use on a daily basis.
        </p>
      </header>

      <div className="space-y-12">
        {categories.map((category) => (
          <section key={category.name}>
            <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
              {category.name}
            </h2>
            <ul className="space-y-4">
              {category.items.map((item) => (
                <li key={item.name}>
                  <h3 className="font-medium text-neutral-900 dark:text-neutral-100">
                    {item.name}
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-0.5">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

