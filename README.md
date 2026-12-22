# The Library — Simple books catalogue

## Task

Simple books catalogue. Search books with the Open Library API and save favorites in `localStorage`.

Assignment link: https://drive.google.com/file/d/1swszcMU9rF_-zRJaA2VchPuU_d7yrAbs/view

Live demo: https://dariia-matrunchyk.netlify.app/

## How to run the app

### Requirements

- Node.js 18+
- npm

### Install dependencies

```bash
npm install
```

### Development server

```bash
npm run dev
```

Open the local URL from the terminal. Usually it is `http://localhost:5173`.

### Production build

```bash
npm run build
```

The build output is in `dist/`:

- `index.html`
- `app.js`
- `assets/` (CSS and icons)

To preview the production build:

```bash
npm run preview
```

## Project structure

- `index.html` - page markup
- `vite.config.js` - Vite config for the development server and production build
- `package.json` - project scripts and dependencies
- `public/assets/icons/` - SVG icons used by the UI
- `src/main.js` - app entry point: search, filter, favorites, and theme events
- `src/api/` - Open Library requests
- `src/favorites/` - favorites saved in `localStorage`
- `src/ui/` - rendering of book cards, favorites, and status messages
- `src/utils/` - debounce, theme, and HTML helpers
- `src/styles/` - CSS styles
- `dist/` - production build (`index.html`, `app.js`, `assets/`)
