'use client';

import { useEffect, useState } from 'react';

type Section = { id: string; label: string };

export default function SectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0].id);

  useEffect(() => {
    const update = () => {
      // Active = the last project whose top has scrolled past 25% of the viewport.
      const line = window.innerHeight * 0.25;
      let current = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      // The last project can't reach the line when the page bottoms out.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && sections.length > 0) current = sections[sections.length - 1].id;
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  return (
    <nav className="section-nav" aria-label="In-page jump links">
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className={active === s.id ? 'is-active' : undefined}>
              <span className="section-nav-line" aria-hidden="true" />
              <span className="section-nav-text">{s.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
