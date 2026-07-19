# Testing

This portfolio ships as a single self-unpacking `index.html`: it base64-decodes
and gunzips ~17 MB of assets in the browser, then swaps
`document.documentElement` for the real React app. The dominant failure mode is
a **silent blank page** — if any step of that unpack throws, the visitor sees
nothing. The tests here guard that path.

## Running locally

```bash
npm install
npx playwright install chromium   # first run only, downloads the browser
npm test
```

If you're on an image that already ships Chromium (and Playwright's own
download is blocked), point the config at it instead of downloading:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chrome npm test
```

## What's covered

`tests/smoke.spec.js` (Playwright, Chromium):

- **page unpacks and renders** — the bundle fully decodes, the real app mounts
  (`#about` present, `FROM.S` wordmark visible), the bundler error overlay never
  appears, and no uncaught exceptions fire.
- **key sections present** — the nav anchor targets (`#about`, `#ai-workflow`,
  `#contact`) exist.
- **interaction is safe** — pressing Escape with nothing open doesn't throw.

## Not yet covered (see the coverage analysis)

Higher-value additions, roughly in priority order:

- Accent-color hex→rgb parser with its NaN fallback (pure function — good unit
  test once the source is de-bundled).
- Stage state machine (auto-advance vs. manual override).
- Lightbox / modal open + close flows across the shadow-DOM boundary.
- `image-slot` drag-drop, scaling, and sidecar persistence.

A structural prerequisite for real unit tests: the original JSX/source is not in
the repo (only the built bundle is). Commit the source to make component-level
testing practical.
