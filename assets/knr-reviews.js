/**
 * knr-reviews — load more visibility
 */
(function () {
  const INIT_FLAG = 'knrReviewsInit';

  function initReviews(root) {
    if (root[INIT_FLAG]) return;
    root[INIT_FLAG] = true;

    const items = Array.from(root.querySelectorAll('.knr-reviews__item'));
    const loadMoreButton = root.querySelector('[data-reviews-load-more]');
    const perPage = parseInt(root.dataset.perPage || '3', 10);
    let visibleCount = perPage;

    if (items.length === 0) return;

    function updateVisibility() {
      items.forEach((item, index) => {
        const isVisible = index < visibleCount;
        item.hidden = !isVisible;
        item.setAttribute('aria-hidden', isVisible ? 'false' : 'true');
      });

      if (loadMoreButton) {
        loadMoreButton.hidden = visibleCount >= items.length;
      }
    }

    loadMoreButton?.addEventListener('click', () => {
      visibleCount = Math.min(visibleCount + perPage, items.length);
      updateVisibility();
    });

    updateVisibility();
  }

  class KnrReviews extends HTMLElement {
    connectedCallback() {
      initReviews(this);
    }
  }

  if (!customElements.get('knr-reviews')) {
    customElements.define('knr-reviews', KnrReviews);
  }

  function boot() {
    document.querySelectorAll('knr-reviews').forEach(initReviews);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    event.target.querySelectorAll('knr-reviews').forEach(initReviews);
  });
})();
