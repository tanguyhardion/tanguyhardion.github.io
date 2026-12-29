import { onMounted, onUnmounted } from 'vue';

/** Same radius as the gradient on .glass-card::after in main.scss. */
const RADIUS = 280;

/**
 * Lights up card borders near the cursor: gives each .glass-card the cursor position relative to
 * itself (--glow-x / --glow-y), which its border gradient follows. Desktop only.
 */
export const useCardGlow = () => {
  let x = 0;
  let y = 0;
  let frame = 0;
  let lit = new Set<HTMLElement>();

  const update = () => {
    frame = 0;
    // Read every position first, then write, so the browser computes the layout only once
    const near = [...document.querySelectorAll<HTMLElement>('.glass-card')]
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) =>
        x > box.left - RADIUS && x < box.right + RADIUS && y > box.top - RADIUS && y < box.bottom + RADIUS
      );
    const next = new Set(near.map(({ el }) => el));
    lit.forEach((el) => {
      if (next.has(el)) return;
      el.style.removeProperty('--glow-x');
      el.style.removeProperty('--glow-y');
    });
    near.forEach(({ el, box }) => {
      el.style.setProperty('--glow-x', `${x - box.left}px`);
      el.style.setProperty('--glow-y', `${y - box.top}px`);
    });
    lit = next;
  };

  const schedule = () => {
    frame ||= requestAnimationFrame(update);
  };
  const onMove = (e: MouseEvent) => {
    x = e.clientX;
    y = e.clientY;
    // Scrolling moves the cards under a still cursor. Adding the same listener again does nothing.
    window.addEventListener('scroll', schedule, { passive: true });
    schedule();
  };

  onMounted(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    window.addEventListener('mousemove', onMove, { passive: true });
  });

  onUnmounted(() => {
    window.removeEventListener('mousemove', onMove);
    window.removeEventListener('scroll', schedule);
    cancelAnimationFrame(frame);
  });
};
