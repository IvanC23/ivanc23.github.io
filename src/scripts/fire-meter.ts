// Fire meter and end-of-page card (markup and styles in src/components/FireMeter.astro and Finale.astro).
//
// - Writes the scroll progress (0-1) to --fire-progress on the meter, at most once per frame. Where CSS
//   scroll-driven animations exist, the fill follows the scroll by itself and this value is a fallback
//   (Safari, Firefox, reduced motion).
// - Level = sections whose top has passed 60% of the window height, +1 at the very bottom of the page.
//   Computed from the position, not counted step by step, so a menu click that jumps over several sections
//   lands on the right level. On a level up the flame flares and throws a few sparks, once, when the scroll
//   stops (a long smooth scroll after a menu click flares once, on arrival).
// - The card above the footer appears the first time most of it is in view (or the page bottom is reached),
//   once per page load (kept in a variable only: no cookies, no storage); the flame of the meter bursts at
//   the same moment. The card never takes the focus; its × removes it.
// Only reads positions and toggles classes/custom properties on the page's own elements: no network.

const meter = document.querySelector<HTMLElement>('[data-fire-meter]');
const slot = document.querySelector<HTMLElement>('[data-finale-slot]');
const card = document.querySelector<HTMLElement>('[data-finale]');

// Same sections as the menu, in page order.
const sections = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')]
  .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
  .filter((element): element is HTMLElement => element !== null);

/** A section's level is reached when its top passes this fraction of the window height. */
const LEVEL_LINE = 0.6;
/** Scroll pause after a level up before the flame flares. */
const FLARE_DELAY = 250;
/** How long the effect classes stay on the meter (longer than the longest effect animation). */
const EFFECT_TIME = 2000;
/** Share of the card that must be in view for it to appear. */
const CARD_THRESHOLD = 0.6;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const EFFECTS = ['is-flaring', 'is-bursting', 'sparks-on', 'sparks-few'];

if (meter) {
  let maxScroll = 1;
  let thresholds: number[] = [];
  let level = -1;
  let frame = 0;
  let flareTimer = 0;
  let flarePending = false;
  let effectTimer = 0;
  let burstAt = -Infinity;
  let scrolled = false;
  let atEnd = false;
  let cardInView = false;
  let finaleShown = false;

  function measure() {
    const viewport = window.innerHeight;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - viewport);
    thresholds = sections.map((section) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      return maxScroll > 0 ? clamp((top - viewport * LEVEL_LINE) / maxScroll) : 0;
    });
  }

  /** Restarts one of the meter's effects (CSS animations keyed on these classes). */
  function play(classes: string[]) {
    if (reducedMotion.matches) return;
    window.clearTimeout(effectTimer);
    meter!.classList.remove(...EFFECTS);
    void meter!.offsetWidth; // restart the animations
    meter!.classList.add(...classes);
    effectTimer = window.setTimeout(() => meter!.classList.remove(...EFFECTS), EFFECT_TIME);
  }

  function setLevel(next: number) {
    const rising = next > level && level >= 0;
    level = next;
    meter!.style.setProperty('--fire-level', String(level));
    if (rising) {
      flarePending = true;
      scheduleFlare();
    }
  }

  // The flare waits until the scroll has stopped for FLARE_DELAY (postponed by every scroll event).
  function scheduleFlare() {
    window.clearTimeout(flareTimer);
    flareTimer = window.setTimeout(() => {
      flarePending = false;
      // Do not cut the end-of-page burst short.
      if (performance.now() - burstAt > EFFECT_TIME) play(['is-flaring', 'sparks-on', 'sparks-few']);
    }, FLARE_DELAY);
  }

  function maybeShowFinale() {
    if (!finaleShown && scrolled && (cardInView || atEnd)) showFinale();
  }

  function update() {
    frame = 0;
    const y = window.scrollY;
    const progress = maxScroll > 0 ? clamp(y / maxScroll) : 1;
    atEnd = maxScroll - y <= 2;
    meter!.style.setProperty('--fire-progress', progress.toFixed(4));

    const passed = thresholds.filter((threshold) => progress >= threshold - 0.0001).length;
    const next = passed + (atEnd ? 1 : 0);
    if (next !== level) setLevel(next);
    maybeShowFinale();
  }

  const schedule = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };

  measure();
  update();
  window.addEventListener(
    'scroll',
    () => {
      scrolled = true;
      if (flarePending) scheduleFlare();
      schedule();
    },
    { passive: true },
  );
  // Layout changes (resize, fonts, images): measure the section positions again.
  new ResizeObserver(() => {
    measure();
    schedule();
  }).observe(document.body);

  // ---------- End-of-page card ----------
  if (card && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        cardInView = entry.intersectionRatio >= CARD_THRESHOLD;
        maybeShowFinale();
      },
      { threshold: CARD_THRESHOLD },
    );
    observer.observe(card);
  }

  function showFinale() {
    finaleShown = true;
    if (!card || !slot) return;
    card.classList.add('is-in', 'sparks-on');
    burstAt = performance.now();
    play(['is-bursting', 'sparks-on']);

    card.querySelector('[data-finale-close]')?.addEventListener('click', () => {
      // The focus is on the × : hand it to the next element in the tab order (the footer's first link),
      // so it is not lost when the card goes away.
      const next = document.querySelector<HTMLElement>('.site-footer a');
      const remove = () => {
        slot.hidden = true;
        next?.focus({ preventScroll: true });
      };
      if (reducedMotion.matches) {
        remove();
        return;
      }
      card.classList.add('is-out');
      card.addEventListener('transitionend', remove, { once: true });
      window.setTimeout(remove, 400);
    });
  }
}
