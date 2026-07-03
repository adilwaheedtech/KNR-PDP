/**
 * knr-footer — mobile menu accordions, always open on desktop
 */
(function () {
  const DESKTOP_BREAKPOINT = 990;

  function syncFooterMenus(root) {
    const menus = root.querySelectorAll('[data-knr-footer-menu]');
    const isDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;

    menus.forEach((menu) => {
      menu.open = isDesktop;
    });
  }

  function initFooterMenus(root) {
    const onResize = () => syncFooterMenus(root);
    syncFooterMenus(root);
    window.addEventListener('resize', onResize);

    root.addEventListener('knr-footer:destroy', () => {
      window.removeEventListener('resize', onResize);
    });
  }

  function boot() {
    document.querySelectorAll('[data-knr-footer-menus]').forEach(initFooterMenus);
  }

  function boot() {
    document.querySelectorAll('[data-knr-footer-menus]').forEach(initFooterMenus);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('shopify:section:load', (event) => {
    const root = event.target.querySelector('[data-knr-footer-menus]');
    if (root) initFooterMenus(root);
  });
})();
