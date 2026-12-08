// Reveal on enter: marks each `.reveal` element with `is-visible` the first time it enters the viewport.
// The fade + rise itself is a CSS transition (src/styles/motion.css). Runs only when the inline script in
// BaseLayout has set `html.js-reveal` (JavaScript on, IntersectionObserver available, no reduced motion).
// Clicking a menu link replays the reveal of the section it leads to.

const root = document.documentElement;

if (root.classList.contains('js-reveal')) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // one time only: no fading out when scrolling back up
        }
      }
    },
    // Starts when the element's top passes 10% above the bottom edge, so the motion happens in sight.
    { rootMargin: '0px 0px -10% 0px' },
  );

  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

  // Menu click: hide the section's elements at once (no fade out), then let the observer reveal them again
  // while the page scrolls there.
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')) {
    link.addEventListener('click', () => {
      const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!section) return;
      const elements = [...section.querySelectorAll('.reveal')];
      for (const element of elements) {
        element.classList.add('reveal-reset');
        element.classList.remove('is-visible');
      }
      void section.offsetHeight; // apply the hidden state before transitions come back
      for (const element of elements) {
        element.classList.remove('reveal-reset');
        observer.observe(element);
      }
    });
  }
}
