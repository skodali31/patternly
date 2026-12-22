# Patternly web app

React + TypeScript (Vite). Talks to the API from `backend/` (`uv run patternly serve`; add `--offline` to try the app
without the paid tutor).

```
npm install
npm run dev     # http://localhost:5173, proxies /api to http://127.0.0.1:8000 (set API_URL to change it)
npm test
npm run lint
npm run build
```

- `src/quilt.ts` holds the quilt blocks, one per pattern in `content/patterns.yaml`. A test fails if one is missing.
- `src/index.css` holds all the styles. Panels are flat, square-edged color. The one `.glass` class is only for things
  that float over quilt blocks: the top bar, the sign-in card, and the pattern's name at the reveal.
- Nothing on the page may hint at today's pattern before the reveal.
