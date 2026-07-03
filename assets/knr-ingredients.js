/**
 * knr-ingredients — custom web components (scoped to ingredients section)
 */
(function () {
  class KnrIngredientsTooltip extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      this.variantInput = this.form?.querySelector('[name="id"]');
      this.priceEl = this.querySelector('[data-price]');
      this.submitButton = this.form?.querySelector('[type="submit"]');
      this.submitLabel = this.submitButton?.querySelector('.knr-ingredients__tooltip-submit-label');
      this.cart = document.querySelector('cart-notification') || document.querySelector('cart-drawer');
      this.variantData = JSON.parse(this.querySelector('[data-variants]')?.textContent || '[]');

      this.querySelectorAll('.knr-ingredients__tooltip-variant').forEach((button) => {
        button.addEventListener('click', () => this.onOptionClick(button));
      });

      if (this.form) {
        if (document.querySelector('cart-drawer') && this.submitButton) {
          this.submitButton.setAttribute('aria-haspopup', 'dialog');
        }
        this.form.addEventListener('submit', this.onSubmit.bind(this));
      }
    }

    onOptionClick(button) {
      if (button.disabled || button.classList.contains('knr-ingredients__tooltip-variant--selected')) return;

      const optionIndex = parseInt(button.dataset.optionIndex, 10);
      const optionValue = button.dataset.optionValue;
      const selectedValues = this.getSelectedValues();
      selectedValues[optionIndex] = optionValue;

      const variant = this.findVariant(selectedValues);
      if (!variant) return;

      this.querySelectorAll(`[data-option-index="${optionIndex}"]`).forEach((optionButton) => {
        optionButton.classList.toggle(
          'knr-ingredients__tooltip-variant--selected',
          optionButton.dataset.optionValue === optionValue
        );
      });

      this.updateAvailability(selectedValues);
      this.selectVariant(variant);
    }

    getSelectedValues() {
      const values = [];
      const optionIndexes = new Set(
        Array.from(this.querySelectorAll('.knr-ingredients__tooltip-variant')).map((btn) => btn.dataset.optionIndex)
      );

      optionIndexes.forEach((optionIndex) => {
        const selected = this.querySelector(
          `.knr-ingredients__tooltip-variant--selected[data-option-index="${optionIndex}"]`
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
        Array.from(this.querySelectorAll('.knr-ingredients__tooltip-variant')).map((btn) => btn.dataset.optionIndex)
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
          button.classList.toggle('knr-ingredients__tooltip-variant--disabled', !exists);
        });
      });
    }

    selectVariant(variant) {
      if (!this.variantInput) return;

      this.variantInput.value = variant.id;
      this.variantInput.disabled = !variant.available;

      if (this.priceEl && variant.price_money) {
        this.priceEl.textContent = variant.price_money;
      }

      if (this.submitButton) {
        this.submitButton.disabled = !variant.available;
      }

      if (this.submitLabel) {
        this.submitLabel.textContent = variant.available
          ? this.submitButton.dataset.availableLabel || this.submitLabel.textContent
          : this.submitButton.dataset.soldOutLabel || 'Sold out';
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

    onSubmit(event) {
      event.preventDefault();
      if (!this.submitButton || this.submitButton.getAttribute('aria-disabled') === 'true' || this.submitButton.disabled) {
        return;
      }

      this.submitButton.classList.add('knr-ingredients__tooltip-submit--loading');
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
            console.error(response.description || response.message);
            return;
          }

          if (!this.cart) {
            window.location = window.routes.cart_url;
            return;
          }

          if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
            publish(PUB_SUB_EVENTS.cartUpdate, {
              source: 'knr-ingredients-tooltip',
              productVariantId: formData.get('id')
            });
          }

          this.cart.renderContents(response);
          this.clearCartEmptyState();
        })
        .catch((error) => {
          console.error(error);
        })
        .finally(() => {
          this.submitButton.classList.remove('knr-ingredients__tooltip-submit--loading');
          this.submitButton.removeAttribute('aria-disabled');
        });
    }
  }

  if (!customElements.get('knr-ingredients-tooltip')) {
    customElements.define('knr-ingredients-tooltip', KnrIngredientsTooltip);
  }
})();
