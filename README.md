# KNR-TEST — Shopify Product Page Theme

A custom Shopify product page built on a dedicated Liquid template, with every section isolated into its own `knr-`-prefixed section file, scoped CSS, and non-blocking vanilla JavaScript.

---

## Live store

| | |
|---|---|
| |
| **Product page** | https://serum-test-fqzs0wan.myshopify.com/products/serum-precieux-regenerant |
| **Store password** | `KNRDEV` |

> The storefront is password-protected. Enter `KNRDEV` on the password page to view it.

---

## Tech stack

- **Templating:** Liquid
- **Styling:** Vanilla CSS (scoped per section, BEM-style `knr-*` naming). No Tailwind or CSS frameworks.
- **Scripting:** Vanilla JavaScript (Web Components / `customElements`). No jQuery, React, or other frameworks.
- **Font:** [Inter](https://fonts.google.com/specimen/Inter) — loaded from Google Fonts in `layout/theme.liquid`.

---

## Conventions

- The product page uses a dedicated template: `templates/product.knr-serum.json`.
- Every page section lives in its own Liquid file prefixed with `knr-` (e.g. `sections/knr-product-main.liquid`).
- CSS for each section is **scoped** — one stylesheet per section, loaded via `stylesheet_tag`, namespaced with `knr-<section>__*` selectors so styles never leak across sections.
- JavaScript is **non-blocking** — every section script is loaded with `defer`, and each self-initializes on `DOMContentLoaded` and `shopify:section:load`.

---

## Project structure

```
knr-test/
├── assets/                     # Scoped CSS + vanilla JS, one pair per section
│   ├── knr-base.css            # Shared layout constraints (1440px canvas)
│   ├── knr-product-main.css / .js
│   ├── knr-ingredients.css / .js
│   ├── knr-how-to-use.css / .js
│   ├── knr-testimonials.css / .js
│   ├── knr-faq.css
│   ├── knr-reviews.css / .js
│   ├── knr-latest-news.css / .js
│   ├── knr-newsletter.css
│   ├── knr-reinsurance.css / .js
│   ├── knr-header.css / .js
│   └── knr-footer.css / .js
├── sections/                   # One knr- section file per page block
│   ├── knr-product-main.liquid
│   ├── knr-ingredients.liquid
│   ├── knr-how-to-use.liquid
│   ├── knr-testimonials.liquid
│   ├── knr-faq.liquid
│   ├── knr-reviews.liquid
│   ├── knr-latest-news.liquid
│   ├── knr-newsletter.liquid
│   ├── knr-reinsurance.liquid
│   ├── knr-header.liquid
│   └── knr-footer.liquid
├── snippets/                   # Reusable knr- snippets (icons, price, cards…)
├── templates/
│   └── product.knr-serum.json  # Dedicated product template
└── layout/
    └── theme.liquid            # Loads Inter font + global head
```

---

## Product page sections (render order)

1. `knr-product-main` — gallery, title, variant picker, price, buy buttons, accordions, upsells
2. `knr-ingredients`
3. `knr-how-to-use`
4. `knr-testimonials`
5. `knr-faq`
6. `knr-reviews`
7. `knr-latest-news`
8. `knr-newsletter`
9. `knr-reinsurance`

---

## Local development

Requires the [Shopify CLI](https://shopify.dev/docs/themes/tools/cli).

```bash
# Connect + start a live-reloading dev server
shopify theme dev --store serum-test-fqzs0wan.myshopify.com

# Preview a specific product page
# → open the local URL, then append:
#   /products/serum-precieux-regenerant

# Push local changes to a theme on the store
shopify theme push

# Pull the latest theme from the store
shopify theme pull
```
