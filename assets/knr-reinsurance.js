/**
 * knr-reinsurance — mobile carousel dash pagination
 */
(function () {
  const MOBILE_BREAKPOINT = 990;
  const INIT_FLAG = 'knrReinsuranceInit';

  function isMobile() {
    return window.innerWidth < MOBILE_BREAKPOINT;
  }

  function setActiveDash(dashes, index) {
    dashes.forEach((dash, dashIndex) => {
      dash.classList.toggle('is-active', dashIndex === index);
    });
  }

  function initCarousel(carousel) {
    if (carousel[INIT_FLAG]) return;
    carousel[INIT_FLAG] = true;

    const viewport = carousel.querySelector('.knr-reinsurance__viewport');
    const items = Array.from(carousel.querySelectorAll('.knr-reinsurance__item'));
    const dashes = Array.from(carousel.querySelectorAll('.knr-reinsurance__dash'));

    if (!viewport || items.length === 0) return;

    let scrollTicking = false;

    function updateActiveSlide() {
      if (!isMobile() || dashes.length === 0) return;

      const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
      let activeIndex = 0;
      let smallestDistance = Infinity;

      items.forEach((item, index) => {
        const itemCenter = item.offsetLeft + item.offsetWidth / 2;
        const distance = Math.abs(viewportCenter - itemCenter);

        if (distance < smallestDistance) {
          smallestDistance = distance;
          activeIndex = index;
        }
      });

      setActiveDash(dashes, activeIndex);
    }

    function onScroll() {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateActiveSlide();
        scrollTicking = false;
      });
    }

    viewport.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateActiveSlide);

    if (items.length > 1 && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!isMobile() || dashes.length === 0) return;

          let bestEntry = null;

          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          });

          if (!bestEntry) return;

          const index = items.indexOf(bestEntry.target);
          if (index < 0) return;

          setActiveDash(dashes, index);
        },
        {
          root: viewport,
          threshold: [0.5, 0.65, 0.85],
        }
      );

      items.forEach((item) => observer.observe(item));
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(updateActiveSlide);
    });
  }

  class KnrReinsuranceCarousel extends HTMLElement {
    connectedCallback() {
      initCarousel(this);
    }
  }

  if (!customElements.get('knr-reinsurance-carousel')) {
    customElements.define('knr-reinsurance-carousel', KnrReinsuranceCarousel);
  }

  function boot() {
    document.querySelectorAll('knr-reinsurance-carousel').forEach(initCarousel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    event.target.querySelectorAll('knr-reinsurance-carousel').forEach(initCarousel);
  });
})();
