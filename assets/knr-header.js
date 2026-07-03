/**
 * knr-header — mobile menu drawer + overlay scroll background
 */
(function () {
  const SCROLL_THRESHOLD = 8;
  const INIT_FLAG = 'knrHeaderDrawerInit';

  class KnrHeaderMenuDrawer {
    constructor(root) {
      if (root[INIT_FLAG]) return;
      root[INIT_FLAG] = true;

      this.root = root;
      this.toggle = root.querySelector('[data-knr-menu-toggle]');
      this.panel = root.querySelector('[data-knr-menu-panel]');
      this.overlay = root.querySelector('[data-knr-menu-overlay]');
      this.closeButtons = root.querySelectorAll('[data-knr-menu-close]');
      this.menuOpen = root.querySelector('.knr-header__menu-open');
      this.menuClose = root.querySelector('.knr-header__menu-close');

      if (!this.toggle || !this.panel || !this.overlay) return;

      this.isOpen = false;
      this.onKeyDown = this.onKeyDown.bind(this);

      this.toggle.addEventListener('click', () => {
        this.isOpen ? this.close() : this.open();
      });

      this.overlay.addEventListener('click', () => this.close());
      this.closeButtons.forEach((button) => {
        button.addEventListener('click', () => this.close());
      });

      this.panel.querySelectorAll('a[href]').forEach((link) => {
        link.addEventListener('click', () => this.close());
      });
    }

    open() {
      if (this.isOpen) return;

      this.isOpen = true;
      this.root.classList.add('is-open');
      this.toggle.setAttribute('aria-expanded', 'true');
      this.panel.setAttribute('aria-hidden', 'false');
      this.overlay.hidden = false;
      if (this.menuOpen) this.menuOpen.hidden = true;
      if (this.menuClose) this.menuClose.hidden = false;
      document.body.classList.add('knr-header-drawer-open');
      document.addEventListener('keydown', this.onKeyDown);
      this.panel.focus();
    }

    close() {
      if (!this.isOpen) return;

      this.isOpen = false;
      this.root.classList.remove('is-open');
      this.toggle.setAttribute('aria-expanded', 'false');
      this.panel.setAttribute('aria-hidden', 'true');
      this.overlay.hidden = true;
      if (this.menuOpen) this.menuOpen.hidden = false;
      if (this.menuClose) this.menuClose.hidden = true;
      document.body.classList.remove('knr-header-drawer-open');
      document.removeEventListener('keydown', this.onKeyDown);
      this.toggle.focus();
    }

    onKeyDown(event) {
      if (event.code === 'Escape') {
        event.preventDefault();
        this.close();
      }
    }
  }

  function updateScrollState(header) {
    header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
  }

  function initScrollHeader(header) {
    if (!header.classList.contains('knr-header--overlay')) return;
    if (header.dataset.scrollInit === 'true') return;

    header.dataset.scrollInit = 'true';

    const onScroll = () => updateScrollState(header);

    updateScrollState(header);
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function boot(root = document) {
    root.querySelectorAll('[data-knr-header-drawer]').forEach((drawer) => {
      new KnrHeaderMenuDrawer(drawer);
    });
    root.querySelectorAll('.knr-header--overlay').forEach(initScrollHeader);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => boot());
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    boot(event.target);
  });
})();
