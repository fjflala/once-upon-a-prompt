# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## E2E tests

The end-to-end tests use [Playwright](https://playwright.dev) with Chromium and a mock of Chrome's `LanguageModel` API (`e2e/mock-language-model.ts`), so they don't need the local model.

```bash
npx playwright install chromium   # once
npm run test:e2e
```

The dev server starts automatically (or is reused if it is already running on port 5173).

## Deploy to GitHub Pages

The app is deployed to https://fjflala.github.io/once-upon-a-prompt/ by `.github/workflows/deploy.yml`.

One-time setup: in the GitHub repo go to **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**. After that, every push to `main` lints, builds and deploys the site.

The workflow sets `VITE_BASE=/once-upon-a-prompt/` (see `vite.config.ts`); locally the base stays `/`. Chrome's built-in language model needs a compatible Chromium browser and a secure context, which HTTPS on GitHub Pages provides.
