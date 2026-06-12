# Javi Piazza Web — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Single-page Astro + Tailwind CSS website for a freelance digital consultant in Sevilla — serves as client acquisition tool with 8 sections and functional contact form.

**Architecture:** Static Astro site with component-per-section structure, no client-side routing. Scroll animations via IntersectionObserver, nav state via scroll listener, contact form via Formspree POST. Mobile-first, semantic HTML, SEO baked into Layout.astro via schema.org + Open Graph.

**Tech Stack:** Astro 4, @astrojs/tailwind 5, @astrojs/sitemap 3, Tailwind CSS 3, Google Fonts (Outfit + Inter), Formspree (serverless form), SVG icons (inline, no icon lib dependency)

---

## Color Palette (Tailwind config)
- `brand-bg`: `#FAFAF7` — warm white background
- `brand-primary`: `#1B3A5C` — deep blue (trust, professionalism)
- `brand-accent`: `#D4763B` — burnt orange (energy, Sevilla)
- `brand-text`: `#2D2D2D` — near-black text
- `brand-surface`: `#F0EDE8` — warm light gray surfaces

## File Structure
```
javi-piazza-web/
├── package.json
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
├── public/
│   ├── favicon.svg
│   ├── manifest.json
│   └── robots.txt
└── src/
    ├── layouts/Layout.astro      — HTML shell, meta, schema.org, fonts
    ├── styles/global.css         — Tailwind directives, reveal animation, base
    ├── components/
    │   ├── Nav.astro             — Sticky nav, smooth scroll, mobile hamburger
    │   ├── Hero.astro            — Headline, 2 CTAs, SVG dashboard illustration
    │   ├── Problem.astro         — 4 pain point cards
    │   ├── About.astro           — Photo placeholder + bio
    │   ├── Services.astro        — 5 service cards with icons + prices
    │   ├── Pricing.astro         — Summary grid + CTA
    │   ├── Process.astro         — 4-step timeline
    │   ├── Contact.astro         — Formspree form + contact details
    │   ├── Footer.astro          — Copyright, links, tagline
    │   └── WhatsAppButton.astro  — Fixed bottom-right floating button
    └── pages/index.astro         — Assembles all sections
```

## Tasks

### Task 1: Project config files
- [ ] Write `package.json` with astro + tailwind + sitemap deps
- [ ] Write `astro.config.mjs` with tailwind + sitemap integrations + site URL
- [ ] Write `tailwind.config.mjs` with brand palette + Outfit/Inter fonts
- [ ] Write `tsconfig.json` (Astro recommended)
- [ ] Write `.env.example` documenting PUBLIC_FORMSPREE_FORM_ID + PUBLIC_WHATSAPP_NUMBER
- [ ] Write `.gitignore`
- [ ] Run `npm install`

### Task 2: Layout + global styles
- [ ] Write `src/layouts/Layout.astro` (meta, OG, schema.org, fonts, viewport)
- [ ] Write `src/styles/global.css` (Tailwind directives + reveal animation class)

### Task 3: Nav
- [ ] Write `src/components/Nav.astro` (sticky, links, hamburger, scroll effect)

### Task 4: Hero
- [ ] Write `src/components/Hero.astro` (headline, CTAs, SVG illustration)

### Task 5: Problem
- [ ] Write `src/components/Problem.astro` (4 pain point cards)

### Task 6: About
- [ ] Write `src/components/About.astro` (placeholder photo + bio text)

### Task 7: Services
- [ ] Write `src/components/Services.astro` (5 service cards with icons, bullets, prices)

### Task 8: Pricing summary
- [ ] Write `src/components/Pricing.astro` (summary grid, IVA note, CTA)

### Task 9: Process
- [ ] Write `src/components/Process.astro` (4-step numbered timeline)

### Task 10: Contact
- [ ] Write `src/components/Contact.astro` (Formspree form + contact info)

### Task 11: Footer + WhatsApp
- [ ] Write `src/components/Footer.astro`
- [ ] Write `src/components/WhatsAppButton.astro`

### Task 12: Page + public assets
- [ ] Write `src/pages/index.astro` (assemble all components, scroll JS inline)
- [ ] Write `public/favicon.svg` (JP monogram)
- [ ] Write `public/manifest.json`
- [ ] Write `public/robots.txt`
- [ ] Write `README.md`

### Task 13: Build verification
- [ ] Run `npm run build` — expect zero errors
- [ ] Run `npm run preview` to verify locally
