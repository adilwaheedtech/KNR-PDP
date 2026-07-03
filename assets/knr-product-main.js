/**
 * knr-product-main — custom web components (scoped to product section)
 */
(function () {
  const MOBILE_BREAKPOINT = 990;

  class KnrProductGallery extends HTMLElement {
    connectedCallback() {
      this.mobileMedia = this.querySelector('.knr-product-main__mobile-media');
      this.track = this.querySelector('.knr-product-main__mobile-media .knr-product-main__gallery-track');
      this.slides = this.track
        ? Array.from(this.track.querySelectorAll('.knr-product-main__gallery-slide'))
        : [];
      this.progressSegments = Array.from(this.querySelectorAll('[data-gallery-progress-segment]'));
      this.prevButton = this.querySelector('[data-gallery-prev]');
      this.nextButton = this.querySelector('[data-gallery-next]');
      this.currentIndex = 0;
      this.touchStartX = 0;
      this.touchDeltaX = 0;

      this.slides.forEach((slide) => {
        const image = slide.querySelector('img');
        if (!image) return;
        if (image.complete) return;
        image.addEventListener('load', () => this.syncMobileMediaHeight(), { once: true });
      });

      this.prevButton?.addEventListener('click', () => this.goTo(this.currentIndex - 1));
      this.nextButton?.addEventListener('click', () => this.goTo(this.currentIndex + 1));

      this.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
      this.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });
      this.addEventListener('touchend', this.onTouchEnd.bind(this));

      this.onResize = this.onResize.bind(this);
      window.addEventListener('resize', this.onResize);
      this.onResize();
    }

    disconnectedCallback() {
      window.removeEventListener('resize', this.onResize);
    }

    onResize() {
      if (window.innerWidth >= MOBILE_BREAKPOINT) {
        if (this.track) this.track.style.transform = '';
        this.syncMobileMediaHeight();
        return;
      }
      this.goTo(this.currentIndex, false);
    }

    syncMobileMediaHeight() {
      if (!this.mobileMedia) return;

      if (window.innerWidth >= MOBILE_BREAKPOINT) {
        this.mobileMedia.style.height = '';
        return;
      }

      const activeSlide = this.slides[this.currentIndex];
      if (!activeSlide) return;

      this.mobileMedia.style.height = `${activeSlide.offsetHeight}px`;
    }

    onTouchStart(event) {
      if (window.innerWidth >= MOBILE_BREAKPOINT) return;
      this.touchStartX = event.touches[0].clientX;
      this.touchDeltaX = 0;
    }

    onTouchMove(event) {
      if (window.innerWidth >= MOBILE_BREAKPOINT) return;
      this.touchDeltaX = event.touches[0].clientX - this.touchStartX;
    }

    onTouchEnd() {
      if (window.innerWidth >= MOBILE_BREAKPOINT) return;
      if (Math.abs(this.touchDeltaX) < 40) return;
      if (this.touchDeltaX < 0 && this.currentIndex < this.slides.length - 1) {
        this.goTo(this.currentIndex + 1);
      } else if (this.touchDeltaX > 0 && this.currentIndex > 0) {
        this.goTo(this.currentIndex - 1);
      }
    }

    goTo(index, animate = true) {
      if (!this.track || this.slides.length === 0) return;
      this.currentIndex = Math.max(0, Math.min(index, this.slides.length - 1));
      if (window.innerWidth < MOBILE_BREAKPOINT) {
        this.track.style.transition = animate ? 'transform 0.35s ease' : 'none';
        this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;
      } else if (this.track) {
        this.track.style.transform = '';
      }
      this.updateControls();
      this.syncMobileMediaHeight();
    }

    updateControls() {
      this.progressSegments.forEach((segment, segmentIndex) => {
        segment.classList.toggle('is-active', segmentIndex <= this.currentIndex);
      });

      if (this.prevButton) {
        const isFirst = this.currentIndex === 0;
        this.prevButton.classList.toggle('is-hidden', isFirst);
        this.prevButton.toggleAttribute('disabled', isFirst);
      }

      if (this.nextButton) {
        const isLast = this.currentIndex >= this.slides.length - 1;
        this.nextButton.classList.toggle('is-hidden', isLast);
        this.nextButton.toggleAttribute('disabled', isLast);
      }
    }
  }

  class KnrDeliveryCarousel extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('.knr-product-main__delivery-carousel-track');
      this.slides = Array.from(this.querySelectorAll('.knr-product-main__delivery-carousel-slide'));
      this.dots = Array.from(this.querySelectorAll('.knr-product-main__delivery-carousel-dot'));
      this.currentIndex = 0;
      this.touchStartX = 0;
      this.touchDeltaX = 0;

      if (!this.track || this.slides.length <= 1) return;

      this.dots.forEach((dot, index) => {
        dot.addEventListener('click', () => this.goTo(index));
      });

      this.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
      this.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });
      this.addEventListener('touchend', this.onTouchEnd.bind(this));

      this.goTo(0, false);
    }

    onTouchStart(event) {
      this.touchStartX = event.touches[0].clientX;
      this.touchDeltaX = 0;
    }

    onTouchMove(event) {
      this.touchDeltaX = event.touches[0].clientX - this.touchStartX;
    }

    onTouchEnd() {
      if (Math.abs(this.touchDeltaX) < 40) return;
      if (this.touchDeltaX < 0 && this.currentIndex < this.slides.length - 1) {
        this.goTo(this.currentIndex + 1);
      } else if (this.touchDeltaX > 0 && this.currentIndex > 0) {
        this.goTo(this.currentIndex - 1);
      }
    }

    goTo(index, animate = true) {
      if (!this.track || this.slides.length === 0) return;
      this.currentIndex = Math.max(0, Math.min(index, this.slides.length - 1));
      this.track.style.transition = animate ? 'transform 0.35s ease' : 'none';
      this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;
      this.dots.forEach((dot, dotIndex) => {
        dot.classList.toggle('knr-product-main__delivery-carousel-dot--active', dotIndex === this.currentIndex);
        dot.setAttribute('aria-current', dotIndex === this.currentIndex ? 'true' : 'false');
      });
    }
  }

  class KnrUpsellCarousel extends HTMLElement {
    connectedCallback() {
      this.viewport = this.querySelector('.knr-product-main__upsell-viewport');
      this.track = this.querySelector('.knr-product-main__upsell-track');
      this.cards = Array.from(this.querySelectorAll('.knr-product-main__upsell-card'));
      this.prevButton = this.querySelector('.knr-product-main__upsell-prev');
      this.nextButton = this.querySelector('.knr-product-main__upsell-next');
      this.currentOffset = 0;
      this.touchStartX = 0;
      this.touchDeltaX = 0;
      this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');

      if (!this.viewport || !this.track || this.cards.length === 0) return;

      this.prevButton?.addEventListener('click', () => this.scrollPrev());
      this.nextButton?.addEventListener('click', () => this.scrollNext());
      this.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: true });
      this.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });
      this.addEventListener('touchend', this.onTouchEnd.bind(this));
      window.addEventListener('resize', this.onResize.bind(this));

      this.querySelectorAll('.knr-product-main__upsell-add').forEach((button) => {
        button.addEventListener('click', this.onAdd.bind(this));
      });

      this.updateControls();
    }

    disconnectedCallback() {
      window.removeEventListener('resize', this.onResize.bind(this));
    }

    onResize() {
      this.currentOffset = Math.min(this.currentOffset, this.maxOffset);
      this.applyOffset(false);
      this.updateControls();
    }

    getStep() {
      const card = this.cards[0];
      if (!card) return 0;
      const styles = window.getComputedStyle(this.track);
      const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
      return card.offsetWidth + gap;
    }

    get maxOffset() {
      return Math.max(0, this.track.scrollWidth - this.viewport.clientWidth);
    }

    onTouchStart(event) {
      this.touchStartX = event.touches[0].clientX;
      this.touchDeltaX = 0;
    }

    onTouchMove(event) {
      this.touchDeltaX = event.touches[0].clientX - this.touchStartX;
    }

    onTouchEnd() {
      if (Math.abs(this.touchDeltaX) < 40) return;
      if (this.touchDeltaX < 0) {
        this.scrollNext();
      } else {
        this.scrollPrev();
      }
    }

    scrollNext() {
      const step = this.getStep();
      if (!step) return;
      this.currentOffset = Math.min(this.currentOffset + step, this.maxOffset);
      this.applyOffset();
      this.updateControls();
    }

    scrollPrev() {
      const step = this.getStep();
      if (!step) return;
      this.currentOffset = Math.max(this.currentOffset - step, 0);
      this.applyOffset();
      this.updateControls();
    }

    applyOffset(animate = true) {
      this.track.style.transition = animate ? 'transform 0.35s ease' : 'none';
      this.track.style.transform = `translateX(-${this.currentOffset}px)`;
    }

    updateControls() {
      const hideControls = this.maxOffset <= 0;

      if (this.prevButton) {
        this.prevButton.hidden = hideControls;
        this.prevButton.disabled = hideControls || this.currentOffset <= 0;
      }

      if (this.nextButton) {
        this.nextButton.hidden = hideControls;
        this.nextButton.disabled = hideControls || this.currentOffset >= this.maxOffset - 1;
      }
    }

    clearCartEmptyState() {
      if (!this.cart) return;

      if (this.cart.classList.contains('is-empty')) {
        this.cart.classList.remove('is-empty');
      }

      const cartDrawerItems = this.cart.querySelector('cart-drawer-items');
      if (cartDrawerItems && cartDrawerItems.classList.contains('is-empty')) {
        cartDrawerItems.classList.remove('is-empty');
      }
    }

    setUpsellAddLoading(button, isLoading) {
      button.classList.toggle('knr-product-main__upsell-add--loading', isLoading);
    }

    onAdd(event) {
      const button = event.currentTarget;
      const variantId = button.dataset.variantId;

      if (!variantId || button.disabled || button.getAttribute('aria-disabled') === 'true') return;

      button.disabled = true;
      button.setAttribute('aria-disabled', 'true');
      this.setUpsellAddLoading(button, true);

      const config = typeof fetchConfig === 'function' ? fetchConfig('javascript') : { method: 'POST', headers: {} };
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
      delete config.headers['Content-Type'];

      const formData = new FormData();
      formData.append('id', variantId);
      formData.append('quantity', 1);

      if (this.cart) {
        formData.append('sections', this.cart.getSectionsToRender().map((section) => section.id));
        formData.append('sections_url', window.location.pathname);
      }

      config.body = formData;

      fetch(`${routes.cart_add_url}`, config)
        .then((response) => response.json())
        .then((response) => {
          if (response.status) {
            console.error(response.description || response.message);
            return;
          }

          if (!this.cart) {
            window.location = window.routes.cart_url;
            return;
          }

          if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
            publish(PUB_SUB_EVENTS.cartUpdate, {
              source: 'knr-upsell-carousel',
              productVariantId: variantId
            });
          }

          this.cart.renderContents(response);
          this.clearCartEmptyState();
        })
        .catch((error) => {
          console.error(error);
        })
        .finally(() => {
          this.setUpsellAddLoading(button, false);
          button.disabled = false;
          button.removeAttribute('aria-disabled');
        });
    }
  }

  class KnrQuantityInput extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('.knr-product-main__quantity-input');
      this.minusBtn = this.querySelector('[data-action="decrease"]');
      this.plusBtn = this.querySelector('[data-action="increase"]');

      if (!this.input) return;

      this.minusBtn?.addEventListener('click', () => this.changeBy(-1));
      this.plusBtn?.addEventListener('click', () => this.changeBy(1));
      this.input.addEventListener('change', () => this.clampValue());
    }

    changeBy(step) {
      const min = parseInt(this.input.min, 10) || 1;
      const max = this.input.max ? parseInt(this.input.max, 10) : null;
      let next = (parseInt(this.input.value, 10) || min) + step;
      next = Math.max(min, next);
      if (max !== null) next = Math.min(max, next);
      this.input.value = next;
      this.input.dispatchEvent(new Event('change', { bubbles: true }));
      this.updateButtons();
    }

    clampValue() {
      const min = parseInt(this.input.min, 10) || 1;
      const max = this.input.max ? parseInt(this.input.max, 10) : null;
      let value = parseInt(this.input.value, 10) || min;
      value = Math.max(min, value);
      if (max !== null) value = Math.min(max, value);
      this.input.value = value;
      this.updateButtons();
    }

    updateButtons() {
      const min = parseInt(this.input.min, 10) || 1;
      const max = this.input.max ? parseInt(this.input.max, 10) : null;
      const value = parseInt(this.input.value, 10) || min;
      if (this.minusBtn) this.minusBtn.disabled = value <= min;
      if (this.plusBtn) this.plusBtn.disabled = max !== null && value >= max;
    }
  }

  class KnrVariantPicker extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.section;
      this.productUrl = this.dataset.url;
      this.formComponent = document.querySelector(`knr-product-form[data-section="${this.sectionId}"]`);
      this.form = this.formComponent?.querySelector('form');
      this.variantInput = this.form?.querySelector('[name="id"]');
      this.priceContainer = document.getElementById(`knr-price-${this.sectionId}`);
      this.priceContainerMobile = this.formComponent?.querySelector(
        '.knr-product-main__price-host--mobile'
      );
      this.submitButton = this.form?.querySelector('[name="add"]');
      this.variantData = JSON.parse(this.querySelector('[type="application/json"]')?.textContent || '[]');

      this.querySelectorAll('.knr-product-main__variant-option').forEach((button) => {
        button.addEventListener('click', () => this.onOptionClick(button));
      });
    }

    onOptionClick(button) {
      if (button.disabled || button.classList.contains('knr-product-main__variant-option--selected')) return;

      const optionIndex = parseInt(button.dataset.optionIndex, 10);
      const optionValue = button.dataset.optionValue;
      const selectedValues = this.getSelectedValues();
      selectedValues[optionIndex] = optionValue;

      const variant = this.findVariant(selectedValues);
      if (!variant) return;

      this.querySelectorAll(`[data-option-index="${optionIndex}"]`).forEach((optionButton) => {
        optionButton.classList.toggle(
          'knr-product-main__variant-option--selected',
          optionButton.dataset.optionValue === optionValue
        );
      });

      this.updateAvailability(selectedValues);
      this.selectVariant(variant);
    }

    getSelectedValues() {
      const values = [];
      const optionGroups = new Set(
        Array.from(this.querySelectorAll('.knr-product-main__variant-option')).map((btn) => btn.dataset.optionIndex)
      );
      optionGroups.forEach((optionIndex) => {
        const selected = this.querySelector(
          `.knr-product-main__variant-option--selected[data-option-index="${optionIndex}"]`
        );
        values[parseInt(optionIndex, 10)] = selected?.dataset.optionValue;
      });
      return values;
    }

    findVariant(selectedValues) {
      return this.variantData.find((variant) =>
        selectedValues.every((value, index) => variant.options[index] === value)
      );
    }

    updateAvailability(selectedValues) {
      const optionIndexes = new Set(
        Array.from(this.querySelectorAll('.knr-product-main__variant-option')).map((btn) => btn.dataset.optionIndex)
      );

      optionIndexes.forEach((optionIndex) => {
        const index = parseInt(optionIndex, 10);
        this.querySelectorAll(`[data-option-index="${optionIndex}"]`).forEach((button) => {
          const trialValues = [...selectedValues];
          trialValues[index] = button.dataset.optionValue;
          const exists = this.variantData.some(
            (variant) => variant.available && trialValues.every((value, i) => variant.options[i] === value)
          );
          button.disabled = !exists;
          button.classList.toggle('knr-product-main__variant-option--disabled', !exists);
        });
      });
    }

    selectVariant(variant) {
      if (!this.variantInput) return;
      this.variantInput.value = variant.id;
      this.variantInput.disabled = false;

      if (this.dataset.updateUrl !== 'false') {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());
      }

      this.renderProductInfo(variant);
    }

    renderProductInfo(variant) {
      fetch(`${this.productUrl}?variant=${variant.id}&section_id=${this.sectionId}`)
        .then((response) => response.text())
        .then((responseText) => {
          const html = new DOMParser().parseFromString(responseText, 'text/html');
          const priceSource = html.getElementById(`knr-price-${this.sectionId}`);
          const buttonSource = html.getElementById(`knr-submit-${this.sectionId}`);

          if (priceSource && this.priceContainer) {
            this.priceContainer.innerHTML = priceSource.innerHTML;
          }

          if (priceSource && this.priceContainerMobile) {
            this.priceContainerMobile.innerHTML = priceSource.innerHTML;
          }

          if (buttonSource && this.submitButton) {
            const isDisabled = buttonSource.hasAttribute('disabled');
            this.submitButton.disabled = isDisabled;
            const label = buttonSource.querySelector('.knr-product-main__submit-label');
            const targetLabel = this.submitButton.querySelector('.knr-product-main__submit-label');
            if (label && targetLabel) targetLabel.textContent = label.textContent;
          }

          if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
            publish(PUB_SUB_EVENTS.variantChange, {
              data: { sectionId: this.sectionId, html, variant }
            });
          }
        })
        .catch((error) => console.error(error));
    }
  }

  class KnrProductForm extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      this.submitButton = this.querySelector('[type="submit"]');
      this.errorEl = this.querySelector('.knr-product-main__form-error');
      this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
      this.error = false;

      if (!this.form) return;

      const variantInput = this.form.querySelector('[name="id"]');
      if (variantInput) variantInput.disabled = false;

      if (document.querySelector('cart-drawer') && this.submitButton) {
        this.submitButton.setAttribute('aria-haspopup', 'dialog');
      }

      this.form.addEventListener('submit', this.onSubmit.bind(this));
    }

    onSubmit(event) {
      event.preventDefault();
      if (!this.submitButton || this.submitButton.getAttribute('aria-disabled') === 'true') return;

      this.setError();
      this.error = false;
      this.submitButton.classList.add('knr-product-main__submit--loading');
      this.submitButton.setAttribute('aria-disabled', 'true');

      const config = typeof fetchConfig === 'function' ? fetchConfig('javascript') : { method: 'POST', headers: {} };
      config.headers['X-Requested-With'] = 'XMLHttpRequest';
      delete config.headers['Content-Type'];

      const formData = new FormData(this.form);

      if (this.cart) {
        formData.append('sections', this.cart.getSectionsToRender().map((section) => section.id));
        formData.append('sections_url', window.location.pathname);
        this.cart.setActiveElement(document.activeElement);
      }

      if (typeof window.getCurrentSellingPlanId === 'function') {
        formData.append('selling_plan', window.getCurrentSellingPlanId());
      }

      config.body = formData;

      fetch(`${routes.cart_add_url}`, config)
        .then((response) => response.json())
        .then((response) => {
          if (response.status) {
            this.error = true;
            this.setError(response.description || response.message);

            if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
              publish(PUB_SUB_EVENTS.cartError, {
                source: 'knr-product-form',
                productVariantId: formData.get('id'),
                errors: response.description,
                message: response.message
              });
            }
            return;
          }

          if (!this.cart) {
            window.location = window.routes.cart_url;
            return;
          }

          if (!this.error) {
            if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
              publish(PUB_SUB_EVENTS.cartUpdate, {
                source: 'knr-product-form',
                productVariantId: formData.get('id')
              });
            }
          }

          this.cart.renderContents(response);
          this.clearCartEmptyState();
        })
        .catch((error) => {
          console.error(error);
          this.error = true;
          this.setError('Unable to add product to cart.');
        })
        .finally(() => {
          this.submitButton.classList.remove('knr-product-main__submit--loading');
          this.clearCartEmptyState();

          if (!this.error) {
            this.submitButton.removeAttribute('aria-disabled');
          }
        });
    }

    clearCartEmptyState() {
      if (!this.cart) return;

      if (this.cart.classList.contains('is-empty')) {
        this.cart.classList.remove('is-empty');
      }

      const cartDrawerItems = this.cart.querySelector('cart-drawer-items');
      if (cartDrawerItems && cartDrawerItems.classList.contains('is-empty')) {
        cartDrawerItems.classList.remove('is-empty');
      }
    }

    setError(message) {
      if (!this.errorEl) return;
      if (!message) {
        this.errorEl.hidden = true;
        this.errorEl.textContent = '';
        return;
      }
      this.errorEl.hidden = false;
      this.errorEl.textContent = message;
    }
  }

  if (!customElements.get('knr-upsell-carousel')) {
    customElements.define('knr-upsell-carousel', KnrUpsellCarousel);
  }
  if (!customElements.get('knr-delivery-carousel')) {
    customElements.define('knr-delivery-carousel', KnrDeliveryCarousel);
  }
  if (!customElements.get('knr-product-gallery')) {
    customElements.define('knr-product-gallery', KnrProductGallery);
  }
  if (!customElements.get('knr-quantity-input')) {
    customElements.define('knr-quantity-input', KnrQuantityInput);
  }
  if (!customElements.get('knr-variant-picker')) {
    customElements.define('knr-variant-picker', KnrVariantPicker);
  }
  if (!customElements.get('knr-product-form')) {
    customElements.define('knr-product-form', KnrProductForm);
  }
})();
