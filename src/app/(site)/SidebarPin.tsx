'use client';

import { useEffect } from 'react';

/**
 * Lets the sidebar scroll with the page until its bottom (the contact links)
 * reaches the bottom of the viewport, then pins it there. Works by setting the
 * sticky `top` to (viewport height − sidebar height), clamped to 0.
 */
export default function SidebarPin() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.sidebar');
    if (!el) return;

    const update = () => {
      const top = Math.min(0, window.innerHeight - el.offsetHeight);
      el.style.setProperty('--sidebar-top', `${top}px`);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return null;
}
