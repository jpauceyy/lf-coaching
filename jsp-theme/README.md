# JSP Theme — LF Coaching

Custom WordPress **block theme** for LF Coaching (concept 01 "Performance"). Dark, cinematic, scroll-driven.
Everything on the page is made from core Gutenberg blocks, so copy, links, images and the four package cards are edited with the normal editor — no code.

Requires WordPress **6.7+**, PHP **8.0+**.

## Install

1. Zip the `jsp-theme` folder (or use the supplied `jsp-theme.zip`) → **Appearance ▸ Themes ▸ Add New ▸ Upload Theme**.
2. **Activate.** On activation the theme creates a **Home** page from the full pattern and sets it as the static front page (only if your site has no static front page yet — an existing set-up is never overwritten).
3. Open **Pages ▸ Home** and edit.

The compiled CSS/JS are committed in `assets/`, so no build is needed to run the theme.

## Editing the home page

Each section is a block pattern under **Inserter ▸ Patterns ▸ JSP Theme — LF Coaching** (hero, lift, mission, packages, benefits, method, process, results, about, apply, final). Reorder, delete or re-insert them freely. Use the **List View** to navigate.

| You want to… | Do this |
|---|---|
| Change a headline | Click it and type. **Shift+Enter** makes a new line. The outlined / red word is *italic* (`<em>`) — use the italic button to toggle it. |
| Change the hero film | Select the video inside the hero → **Replace**. Use a short, keyframe-heavy MP4 (it is scrubbed with scroll). Set the poster image in the video's toolbar. |
| Edit a package | Click the card: heading = name, first paragraph = price (**bold** the number), second = tagline, list = features, button = link. Card colour = the `k1`–`k4` class in **Advanced ▸ Additional CSS class(es)**; the animated figure = `ex-curl`, `ex-squat`, `ex-swing`, `ex-run`, `ex-pullup`, `ex-pushup`, `ex-rope`. |
| Add / remove a package | Duplicate or delete a card inside the **Stage** group (a card needs `lf-pk` + a `k#` + an `ex-…` class). Update the packages list under **Applications ▸ Form settings**. |
| Edit the mission poster | Each row is a paragraph. Inline formats: **Subscript** = small lead-in, **Superscript** = small line above, *italic* = red word. Tokens: `{squat}` `{swing:bone}` `{run:graph}` `{curl:red}` `{pushup:bone}` add an animated sticker (colours `red`, `bone`, `graph`). |
| Edit testimonials | Inside **Slides**, each slide = metric group + a Quote block. Duplicate a slide to add one. |
| Section colour | Select the section Group → **Styles**: Light / Graphite / Red. |
| Header / footer / menu | **Appearance ▸ Editor ▸ Patterns ▸ Template parts**, or edit the menu in the header's Navigation block. |
| New pages | Use the **Full width (no title)** template and insert any pattern, or the default page template for plain text pages. |

### The application form and BMI calculator

Two custom blocks (`Application Form`, `BMI Calculator`) are placed in the **Apply** section. The form:

- saves every submission under **Applications** in the admin (so nothing is lost if mail fails) **and** emails it;
- is configured under **Applications ▸ Form settings** — recipient address, package list, goal options, thank-you copy;
- has a honeypot, a minimum-time check and a per-IP rate limit, and posts to `POST /wp-json/jsp/v1/application`.

> Email delivery depends on your host. Install an SMTP plugin (e.g. WP Mail SMTP) for reliable delivery.

### Splash loader

The lift-animation loader shows once per browser session on the front page. Turn it off with:

```php
add_filter( 'jsp_theme_splash', '__return_false' );
```

## Developing

Tailwind CSS **v4** (CSS-first config) + esbuild.

```bash
npm install
npm run dev     # watch CSS + JS
npm run build   # minified production build into assets/
```

```
src/css/
  theme.css        entry — imports Tailwind theme/preflight/utilities + the files below
  tokens.css       @theme design tokens (colours, fonts, easing)
  base.css         reset extras, type helpers, default page styles
  components.css   buttons, header/nav, splash, mobile CTA, footer
  sections.css     every home-page section
  forms.css        BMI + application form
  editor.css       editor stylesheet (same, minus preflight) + editor-overrides.css
src/js/            hero, lift, mission, deck, scenes, results, apply, splash… (bundled to assets/js/theme.js)
inc/               markup.php (block helpers) · sections.php (page sections) · setup.php · forms.php
blocks/            application-form, bmi-calculator (server-rendered)
patterns/          inserter patterns (thin wrappers around inc/sections.php)
templates/ parts/  block templates and header/footer
```

**Tailwind notes**

- Theme tokens live in `src/css/tokens.css` (`bg-ink`, `text-red`, `font-head` …).
- Preflight and the theme are in cascade layers; component CSS and utilities are intentionally **unlayered** so they beat WordPress core/global-styles rules. Utilities come last, so a utility class always wins over a component.
- A set of common utilities (spacing, display, text alignment, theme colours, max-width) is safelisted, so editors can type e.g. `mt-8 md:hidden text-red` into *Additional CSS class(es)* with no rebuild. Anything else needs the class to appear in a pattern/template/`src/js` file and `npm run build`.

**Changing page content in code:** edit `inc/sections.php`. The helper functions in `inc/markup.php` emit canonical block markup so the editor never reports "invalid content". Existing pages keep their saved content; re-insert the pattern to pick up code changes.

## Package checkout (Stripe)

Each package's "Choose …" button can go straight to a Stripe-hosted subscription checkout, so no card details touch the site.

1. In Stripe (start in **test mode**), create a product with a **monthly recurring price** for each package, then a **Payment Link** for each.
2. In each Payment Link's settings, set the after-payment confirmation page to the site's **Payment received** page (`/thank-you/`, created with the theme; the exact URL is shown on the Checkout settings page).
3. In WordPress go to **Applications ▸ Checkout** and paste the links, one per line: `Starter | https://buy.stripe.com/…` (names must match the package headings). Only `stripe.com` https links are accepted.
4. Test with Stripe's test card, then repeat steps 1–3 in live mode with the live links.

**Making Stripe's page match the site:** the payment page is hosted by Stripe, so it can't use the theme's CSS, but Stripe's **Settings ▸ Branding** controls its look. Use the logo `assets/img/brand/stripe-logo.png` (512×512, red LF mark on near-black), brand/button colour `#e3261c`, background `#0a0a0b`, a sharp (square) button radius, and the "Inter" font if offered. Set the business name to "LF Coaching". Payment Links have no "cancelled" page; the back arrow returns the visitor to the package they came from.

A package with no link sends visitors to the application form, so there is never a dead button. A link pasted straight into a button's link control in the editor overrides this setting. Logic lives in `inc/checkout.php`.

## Fonts & assets

Anton, Archivo (variable, width axis), Inter Tight and JetBrains Mono are self-hosted in `assets/fonts` and registered through `theme.json` (no Google Fonts requests). Photos/video come from the design pack: `assets/img/coach.webp`, `hero-poster.webp`, `assets/video/hero.mp4`.

## Accessibility & motion

`prefers-reduced-motion` disables the pinned scrubbing, smooth scroll, loader and reveals. Controls are real buttons/links with labels and focus styles, carried over from the concept. A full keyboard + contrast audit of the finished site (e.g. with the `design:accessibility-review` skill or axe) is still worth doing once it is live.
