/**
 * knr-testimonials — before/after comparison + review carousel
 */
(function () {
  const INIT_BEFORE = 'knrBeforeAfterInit';
  const INIT_CAROUSEL = 'knrTestimonialsInit';

  function initBeforeAfter(root) {
    if (root[INIT_BEFORE]) return;
    root[INIT_BEFORE] = true;

    const range = root.querySelector('.knr-before-after__range');
    if (!range) return;

    const update = () => {
      root.style.setProperty('--knr-before-after-position', `${range.value}%`);
    };

    range.addEventListener('input', update);
    update();
  }

  function initCarousel(root) {
    if (root[INIT_CAROUSEL]) return;
    root[INIT_CAROUSEL] = true;

    const slides = Array.from(root.querySelectorAll('.knr-testimonials__slide'));
    const prevButton = root.querySelector('[data-testimonials-prev]');
    const nextButton = root.querySelector('[data-testimonials-next]');
    let currentIndex = 0;

    if (slides.length === 0) return;

    slides.forEach((slide) => {
      slide.querySelectorAll('knr-before-after').forEach(initBeforeAfter);
    });

    function goTo(index) {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));

      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === currentIndex;
        slide.hidden = !isActive;
        slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      });

      if (prevButton) {
        prevButton.disabled = currentIndex === 0;
      }

      if (nextButton) {
        nextButton.disabled = currentIndex === slides.length - 1;
      }
    }

    prevButton?.addEventListener('click', () => goTo(currentIndex - 1));
    nextButton?.addEventListener('click', () => goTo(currentIndex + 1));

    goTo(0);
  }

  class KnrBeforeAfter extends HTMLElement {
    connectedCallback() {
      initBeforeAfter(this);
    }
  }

  class KnrTestimonialsCarousel extends HTMLElement {
    connectedCallback() {
      initCarousel(this);
    }
  }

  if (!customElements.get('knr-before-after')) {
    customElements.define('knr-before-after', KnrBeforeAfter);
  }

  if (!customElements.get('knr-testimonials-carousel')) {
    customElements.define('knr-testimonials-carousel', KnrTestimonialsCarousel);
  }

  function boot() {
    document.querySelectorAll('knr-before-after').forEach(initBeforeAfter);
    document.querySelectorAll('knr-testimonials-carousel').forEach(initCarousel);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    event.target.querySelectorAll('knr-before-after').forEach(initBeforeAfter);
    event.target.querySelectorAll('knr-testimonials-carousel').forEach(initCarousel);
  });
})();
