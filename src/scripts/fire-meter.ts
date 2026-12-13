// Fire meter and end-of-page message (markup and styles in src/components/FireMeter.astro).
//
// - Writes the scroll progress (0-1) to --fire-progress on the meter, at most once per frame. Where CSS
//   scroll-driven animations exist, the fill follows the scroll by itself and this value is a fallback
//   (Safari, Firefox, reduced motion).
// - Level = sections whose top has passed 60% of the window height, +1 at the very bottom of the page.
//   Computed from the position, not counted step by step, so a menu click that jumps over several sections
//   lands on the right level. The flame "flares" once, when the scroll stops after a level up.
// - The message appears the first time the visitor scrolls to the bottom, once per page load (kept in a
//   variable only: no cookies, no storage). It never takes the focus; it closes with its button, with Esc
//   or by itself after --finale-visible-for (paused while hovered or focused).
// Only reads positions and toggles classes/custom properties on the page's own elements: no network.

const meter = document.querySelector<HTMLElement>('[data-fire-meter]');
const ticks = [...document.querySelectorAll<HTMLElement>('[data-fire-tick]')];
const region = document.querySelector<HTMLElement>('[data-finale-region]');
const template = document.querySelector<HTMLTemplateElement>('[data-finale-template]');

// Same sections as the menu, in page order.
const sections = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')]
  .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
  .filter((element): element is HTMLElement => element !== null);

/** A section's level is reached when its top passes this fraction of the window height. */
const LEVEL_LINE = 0.6;
/** Scroll pause after a level up before the flame flares (one flare for a long jump). */
const FLARE_DELAY = 250;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Reads a CSS time token ("8s", "500ms") from the root as milliseconds. */
function cssTime(name: string, fallback: number) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const number = parseFloat(value);
  if (Number.isNaN(number)) return fallback;
  return value.endsWith('ms') ? number : number * 1000;
}

if (meter) {
  let maxScroll = 1;
  let thresholds: number[] = [];
  let level = -1;
  let frame = 0;
  let flareTimer = 0;
  let flarePending = false;
  let scrolled = false;
  let finaleShown = false;

  function measure() {
    const viewport = window.innerHeight;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - viewport);
    thresholds = sections.map((section) => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      return maxScroll > 0 ? clamp((top - viewport * LEVEL_LINE) / maxScroll) : 0;
    });
    ticks.forEach((tick, index) => tick.style.setProperty('--at', (thresholds[index] ?? 1).toFixed(4)));
  }

  function setLevel(next: number) {
    const rising = next > level && level >= 0;
    level = next;
    meter!.style.setProperty('--fire-level', String(level));
    if (rising && !reducedMotion.matches) {
      flarePending = true;
      scheduleFlare();
    }
  }

  // The flare waits until the scroll has stopped for FLARE_DELAY (postponed by every scroll event), so a
  // long smooth scroll after a menu click flares once, on arrival.
  function scheduleFlare() {
    window.clearTimeout(flareTimer);
    flareTimer = window.setTimeout(() => {
      flarePending = false;
      meter!.classList.remove('is-flaring');
      void meter!.offsetWidth; // restart the animation
      meter!.classList.add('is-flaring');
    }, FLARE_DELAY);
  }

  function update() {
    frame = 0;
    const y = window.scrollY;
    const progress = maxScroll > 0 ? clamp(y / maxScroll) : 1;
    const atEnd = maxScroll - y <= 2;
    meter!.style.setProperty('--fire-progress', progress.toFixed(4));

    let passed = 0;
    thresholds.forEach((threshold, index) => {
      const lit = progress >= threshold - 0.0001;
      if (lit) passed += 1;
      ticks[index]?.classList.toggle('is-lit', lit);
    });

    const next = passed + (atEnd ? 1 : 0);
    if (next !== level) setLevel(next);
    if (atEnd && scrolled && !finaleShown) showFinale();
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
  meter.addEventListener('animationend', () => meter.classList.remove('is-flaring'));

  // ---------- Finale ----------
  function showFinale() {
    finaleShown = true;
    const clone = template?.content.firstElementChild?.cloneNode(true);
    if (!region || !(clone instanceof HTMLElement)) return;
    const card: HTMLElement = clone;
    region.append(card);
    // Two frames: the hidden state is painted first, then the class starts the transition.
    requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-in')));

    let timer = 0;
    let running = false;
    let remaining = cssTime('--finale-visible-for', 8000);
    let startedAt = 0;
    const start = () => {
      if (running) return;
      running = true;
      startedAt = performance.now();
      timer = window.setTimeout(hide, remaining);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      window.clearTimeout(timer);
      remaining = Math.max(1500, remaining - (performance.now() - startedAt));
    };
    const isHeld = () => card.matches(':hover') || card.contains(document.activeElement);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    let hidden = false;
    function hide() {
      if (hidden) return;
      hidden = true;
      running = false;
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      // If the keyboard focus is inside the message, hand it to the last footer link, which comes just
      // before it in the tab order, so it is not lost when the message goes away.
      if (card.contains(document.activeElement)) {
        document.querySelector<HTMLElement>('.site-footer a[href="#top"]')?.focus({ preventScroll: true });
      }
      if (reducedMotion.matches) {
        card.remove();
        return;
      }
      card.classList.remove('is-in');
      card.addEventListener('transitionend', () => card.remove(), { once: true });
      window.setTimeout(() => card.remove(), cssTime('--finale-duration', 500) + 200);
    }

    card.querySelector('[data-finale-close]')?.addEventListener('click', hide);
    document.addEventListener('keydown', onKey);
    card.addEventListener('pointerenter', pause);
    card.addEventListener('focusin', pause);
    card.addEventListener('pointerleave', () => {
      if (!isHeld()) start();
    });
    card.addEventListener('focusout', (event) => {
      if (!card.contains(event.relatedTarget as Node | null) && !card.matches(':hover')) start();
    });
    start();
  }
}
