/**
 * knr-latest-news — custom mobile carousel
 */
(function () {
  const MOBILE_BREAKPOINT = 990;
  const INIT_FLAG = 'knrLatestNewsInit';

  function isMobile() {
    return window.innerWidth < MOBILE_BREAKPOINT;
  }

  function initCarousel(carousel) {
    if (carousel[INIT_FLAG]) return;
    carousel[INIT_FLAG] = true;

    const viewport = carousel.querySelector('.knr-latest-news__viewport');
    const cards = Array.from(carousel.querySelectorAll('.knr-latest-news__card'));
    const progressFill = carousel.querySelector('.knr-latest-news__progress-fill');

    if (!viewport || cards.length === 0) return;

    const slideCount = cards.length;
    const segmentWidth = 100 / slideCount;
    let scrollTicking = false;

    if (progressFill && slideCount > 1) {
      progressFill.style.width = `${segmentWidth}%`;
    }

    function updateProgress() {
      if (!progressFill || slideCount <= 1 || !isMobile()) return;

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      let activeIndex = 0;

      if (maxScroll > 0) {
        const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
        activeIndex = ratio * (slideCount - 1);
      }

      const maxLeft = 100 - segmentWidth;
      progressFill.style.left = `${(activeIndex / Math.max(1, slideCount - 1)) * maxLeft}%`;
    }

    function onScroll() {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateProgress();
        scrollTicking = false;
      });
    }

    viewport.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateProgress);

    if (slideCount > 1 && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          let bestEntry = null;

          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          });

          if (!bestEntry || !progressFill || !isMobile()) return;

          const index = cards.indexOf(bestEntry.target);
          if (index < 0) return;

          const maxLeft = 100 - segmentWidth;
          progressFill.style.left = `${(index / Math.max(1, slideCount - 1)) * maxLeft}%`;
        },
        {
          root: viewport,
          threshold: [0.35, 0.5, 0.65],
        }
      );

      cards.forEach((card) => observer.observe(card));
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(updateProgress);
    });
  }

  class KnrLatestNewsCarousel extends HTMLElement {
    connectedCallback() {
      initCarousel(this);
    }
  }

  if (!customElements.get('knr-latest-news-carousel')) {
    customElements.define('knr-latest-news-carousel', KnrLatestNewsCarousel);
  }

  function boot() {
    document.querySelectorAll('knr-latest-news-carousel').forEach(initCarousel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    event.target.querySelectorAll('knr-latest-news-carousel').forEach(initCarousel);
  });
})();
