# ModernoKonsepto-WebsitePrototype

Frontend (design / UI) for the Moderno Konsepto website: a product-catalog site for wall panels, flooring, and decorative surfaces.

All content and data come from the companion backend repo, [`ModernoKonsepto-WebsitePrototype-backend`](https://github.com/28JUSTine/ModernoKonsepto-WebsitePrototype-backend). **This repo is for design and UI/UX only; data changes belong in the backend.**

**Tech stack:** JavaScript, [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), React Router, Lucide icons.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: hero slider, why choose us, features, product categories, featured products, partner section, contact form |
| `/products` | Product catalog with category filter and search (`?category=`, `?q=`) |
| `/products/:slug` | Product details: color picker, specs, related products |
| `/portfolio` | Completed projects, filterable by sector |
| `/locate` | Store locator with map |
| `/about` | About the company |
| `/partnership` | Dealer program and application form |
| `/quotation` | Request a quotation (with drawing upload) |

## Requirements

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (`node -v`)
- The backend running locally (see below)

## Run locally

You need **two terminals**: one for the backend, one for this frontend.

### 1. Start the backend

Follow the steps in the backend repo's README. In short, from the `ModernoKonsepto-WebsitePrototype-backend` folder on Windows:

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Check it's running at <http://localhost:8000/api/health>.

### 2. Install frontend dependencies (first time, and whenever `package.json` changes)

From this folder (`ModernoKonsepto-WebsitePrototype`):

```powershell
npm install
```

### 3. Start the frontend

```powershell
npm run dev
```

Open <http://localhost:5173>. The page reloads automatically as you edit files.

Accounts:

- Sign up at <http://localhost:5173/signup> (creates a buyer).
- Admin login is `admin@modernokonsepto.ph` / `ModernoAdmin2026`, then open <http://localhost:5173/admin>.

In development, Vite forwards every `/api/...` and `/media/...` request to the backend at `http://localhost:8000`, so no extra configuration is needed. If the site shows "We couldn't load this content", the backend isn't running.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server at <http://localhost:5173> |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally to test it |

## Project structure

```
index.html               Page shell, fonts, meta tags
public/                  Static files (favicon)
src/
  main.jsx               App entry point
  App.jsx                Routes (URL -> page)
  index.css              Tailwind setup, brand colors, fonts, shared button/input styles
  lib/api.js             Backend requests and error handling
  hooks/                 useApi (fetch data), useFormSubmit, useDocumentTitle
  context/SiteContext.jsx  Loads site info + categories once for the whole app
  components/
    layout/              TopBar, Header (nav, products dropdown, search), Footer
    home/                Homepage sections (Hero, WhyChoose, Features, CategoryGrid, ...)
    forms/               QuotationForm, PartnershipForm
    ProductCard, Swatch, PageHeader, SectionHeading, ...
  pages/                 One file per page
```

## Customizing the design

- **Brand colors and font:** edit the `@theme` block in `src/index.css`. The `brand-*` shades (yellow) are the accent; black (`ink`) and white carry the text and backgrounds.
- **Logo:** `src/components/Logo.jsx` (currently a text-based "MK" mark; swap in an `<img>` when the real logo is ready).
- **Navigation links:** `src/components/layout/Header.jsx` and `Footer.jsx`.
- **Product images:** until real photos are added in the backend, products show a fluted color-swatch placeholder (`src/components/Swatch.jsx`).

## Environment variables

Optional. Copy `.env.example` to `.env` to override the defaults.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | *(empty)* | Backend URL for production builds, e.g. `https://api.modernokonsepto.ph`. Leave empty in development. |
| `BACKEND_DEV_URL` | `http://localhost:8000` | Where the dev server forwards `/api` and `/media` requests. |
