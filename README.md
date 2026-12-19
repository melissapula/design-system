# mfp-design-system

A Lit-based design system, published to npm under the **`@mfp-design-system`** scope and organized as a pnpm monorepo. Every component is a custom element — works in any framework that supports them (Vue, Nuxt, Angular, React 19+, plain HTML).

23 component packages + design tokens. All themable, all tested, all form-associated where it applies.

Live Storybook: https://melissapula.github.io/design-system/, published from `main` by the Docs workflow after CI passes. Run `pnpm storybook` to browse it locally.

For coding agents: [`llms.txt`](./llms.txt) lists every element's attributes, events, slots and parts, plus usage rules. It's generated from the Custom Elements Manifests by `pnpm generate:llms`; CI fails if it's stale.

## What's inside

### Tokens

- **`@mfp-design-system/tokens`** — colors (brand, neutral, semantic, status), spacing, radius, typography, shadows, motion, z-index, breakpoints, letter-spacing, plus 6 brand themes and the `dark` and `dark-auto` modes. Built with Style Dictionary into CSS variables, ES modules, TypeScript types, and JSON.

### Components (alphabetical)

| Package                          | Description                                                          |
| -------------------------------- | -------------------------------------------------------------------- |
| `@mfp-design-system/accordion`   | `<mfp-accordion>` + `<mfp-accordion-item>`; FAQ-style exclusive mode |
| `@mfp-design-system/alert`       | Banner with status icon + optional heading + dismiss                 |
| `@mfp-design-system/angular`     | Angular wrappers for every element; `ControlValueAccessor` for forms |
| `@mfp-design-system/avatar`      | Image with initials fallback; sizes; status dot                      |
| `@mfp-design-system/badge`       | Pill / chip with 6 variants                                          |
| `@mfp-design-system/button`      | Primary / secondary / danger / ghost; form-associated                |
| `@mfp-design-system/card`        | Container with header / body / footer slots                          |
| `@mfp-design-system/checkbox`    | With indeterminate state; form-associated                            |
| `@mfp-design-system/divider`     | Horizontal/vertical separator with optional label                    |
| `@mfp-design-system/footer`      | App footer shell; `default` / `brand` / `dark` variants              |
| `@mfp-design-system/form-field`  | Labeled wrapper for arbitrary form controls                          |
| `@mfp-design-system/icon-button` | Icon-only button; ghost-by-default                                   |
| `@mfp-design-system/input`       | Text input with label/hint/error; form-associated                    |
| `@mfp-design-system/modal`       | Built on native `<dialog>` for free focus trap                       |
| `@mfp-design-system/nav`         | `<mfp-nav-bar>` + `<mfp-side-nav>` + `<mfp-nav-item>`; brand variant |
| `@mfp-design-system/progress`    | Native `<progress>` bar, or stacked segments with a legend           |
| `@mfp-design-system/radio`       | Single radio; siblings auto-deselect by name; form-associated        |
| `@mfp-design-system/react`       | React wrappers with typed props and `onX` event props                |
| `@mfp-design-system/select`      | Wraps native `<select>` for free a11y; form-associated               |
| `@mfp-design-system/spinner`     | Standalone loading indicator                                         |
| `@mfp-design-system/stepper`     | `<mfp-stepper>` + `<mfp-step>`; status colors (green/yellow/red)     |
| `@mfp-design-system/switch`      | Toggle, `role="switch"`; form-associated                             |
| `@mfp-design-system/tabs`        | `<mfp-tabs>` + `<mfp-tab>` + `<mfp-tab-panel>`; full keyboard nav    |
| `@mfp-design-system/textarea`    | Multi-line input; form-associated                                    |
| `@mfp-design-system/toast`       | `showToast({ message, variant, duration })` programmatic API         |
| `@mfp-design-system/tooltip`     | Hover/focus tooltip; 4 placements; min/max width                     |

### Themes

Theme names are the **color** — any app can pick any theme; the "intended for" column just notes where each color came from.

| Theme        | Intended for                              |
| ------------ | ----------------------------------------- |
| `blue`       | default                                   |
| `terracotta` | MFP Studios (cream / terracotta)          |
| `orange`     | garage-sales                              |
| `sand`       | lessonforge (warm neutrals + blue accent) |
| `navy`       | portfolio (melissapula.io)                |
| `emerald`    | frula-homes (fsbo-platform)               |

Character themes are named for their colors, not the character, so the package ships no one else's trademark.

| Theme        | Inspired by      | Colors                                                      |
| ------------ | ---------------- | ----------------------------------------------------------- |
| `badger`     | House Hufflepuff | Yellow text on black buttons, cream neutrals                |
| `raven`      | House Ravenclaw  | `#1f3a7a` blue, bronze button and brand text                |
| `lion`       | House Gryffindor | `#9b1c1c` scarlet, gold button text, parchment neutrals     |
| `serpent`    | House Slytherin  | `#1a5c36` green, silver button text and neutrals            |
| `swamp-sage` | Yoda             | `#4f6b2a` sage green, tan neutrals                          |
| `obsidian`   | Darth Vader      | `#1a1a1a` black, red button text, brand text and focus ring |
| `fulcrum`    | Ahsoka Tano      | `#b34a17` burnt orange, blue brand text                     |
| `bandolier`  | Chewbacca        | `#6b4a2e` fur brown, leather neutrals                       |
| `astro`      | R2-D2            | `#24569e` panel blue, silver neutrals                       |
| `sphere`     | BB-8             | `#a8500f` amber orange, silver borders                      |
| `protocol`   | C-3PO            | `#8a6a12` gold, brass neutrals                              |
| `amethyst`   | Mace Windu       | `#6b2fa3` purple                                            |
| `bounty`     | Boba Fett        | `#4d5e37` olive, red brand text, worn neutrals              |
| `forge`      | The Mandalorian  | `#4f5d69` steel, cool metal neutrals                        |
| `twin-suns`  | Tatooine         | `#a14a16` sunset orange, yellow button text, sand neutrals  |

Service branch themes are named for their colors, not the service, so the package ships no service name, seal, emblem or motto. Each file's header says where its colors came from.

| Theme           | Inspired by       | Colors                                                      |
| --------------- | ----------------- | ----------------------------------------------------------- |
| `onyx-gold`     | U.S. Army         | `#030000` black, gold button text, field-tan neutrals       |
| `scarlet-gold`  | U.S. Marine Corps | `#a50d28` scarlet, gold button text                         |
| `midnight-gold` | U.S. Navy         | `#003b4f` deep sea blue, gold button and brand text         |
| `ultramarine`   | U.S. Air Force    | `#001489` ultramarine, yellow button text                   |
| `graphite`      | U.S. Space Force  | `#1c1d21` black, silver button text and borders, cool grays |
| `crimson-blue`  | U.S. Coast Guard  | `#006ba6` blue, red brand text and focus ring               |

## Using it in an app

```sh
npm install @mfp-design-system/tokens @mfp-design-system/button
```

```ts
// app entry
import '@mfp-design-system/tokens/css';
import '@mfp-design-system/tokens/themes/terracotta'; // pick one theme
import '@mfp-design-system/button';
```

```html
<mfp-button variant="primary">Save</mfp-button>
```

### Framework notes

- **Vue 3 / Nuxt** — `compilerOptions: { isCustomElement: (tag) => tag.startsWith('mfp-') }`
- **Angular** — `@mfp-design-system/angular` wraps every element as a standalone component (`MFP_COMPONENTS`, plus `MFP_FORM_CONTROLS` with `ControlValueAccessor` support), so templates need no `CUSTOM_ELEMENTS_SCHEMA`
- **React** — `@mfp-design-system/react` wraps every element with typed props and `onX` event props (React 17–19). React 19 also renders the tags natively, without types or event props
- **Plain HTML** — just use the tags

### Forms

Form-input components (`button[type="submit"]`, `input`, `textarea`, `select`, `checkbox`, `switch`, `radio`) participate in native HTML form submission via `ElementInternals`. `new FormData(form).get('email')` Just Works, `required` triggers native validation, `error` becomes a custom validity message.

### Theming

Components consume semantic CSS variables (`--color-brand-primary`, `--color-brand-primary-hover`, etc.). A theme file is a `:root { … }` block that overrides those vars. Apps pick a theme with one extra import — every component re-skins automatically.

Authoring new themes: drop a file in `packages/tokens/src/themes/<name>.css`, add a `./themes/<name>` subpath export to `packages/tokens/package.json`, rebuild.

## Repo layout

```
packages/
  tokens/             design tokens (Style Dictionary) + themes
  <component>/        one package per component
                      ├── src/<name>.ts         Lit element
                      ├── src/<name>.stories.ts Storybook stories
                      ├── src/<name>.test.ts    Web Test Runner tests
                      ├── package.json          public exports
                      └── README.md             per-component docs
apps/
  storybook/          Storybook for component development & docs
.changeset/           queued changesets for the next Version PR
```

Stories are discovered from both `apps/storybook/stories/**` and `packages/*/src/**/*.stories.ts`, so each component package ships its own stories next to its source.

## Local development

### Requirements

- Node.js >= 20.11 (`nvm use` reads `.nvmrc`)
- pnpm >= 9 (`corepack enable` gets you the version pinned in `package.json`)

### Getting started

```sh
pnpm install
pnpm build         # build all packages
pnpm storybook     # http://localhost:6006
```

### Scripts

| Script                  | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `pnpm build`            | Build all workspace packages                                               |
| `pnpm dev`              | Run `dev` in every package, in parallel                                    |
| `pnpm lint`             | ESLint across the repo                                                     |
| `pnpm format`           | Prettier-format all files                                                  |
| `pnpm format:check`     | CI-style format check                                                      |
| `pnpm typecheck`        | TypeScript check on every package                                          |
| `pnpm test`             | Web Test Runner across all packages (Chromium via Playwright)              |
| `pnpm generate:llms`    | Regenerate `llms.txt` from the built Custom Elements Manifests             |
| `pnpm generate:react`   | Regenerate the React wrappers from the built Custom Elements Manifests     |
| `pnpm generate:angular` | Regenerate the Angular component wrappers from the built manifests         |
| `pnpm storybook`        | Run Storybook locally                                                      |
| `pnpm build-storybook`  | Build static Storybook output                                              |
| `pnpm changeset`        | Create a new changeset                                                     |
| `pnpm validate:quick`   | Run CI's fast checks (audit, contrast, format, lint, typecheck)            |
| `pnpm validate`         | Run the full CI gate locally (audit, format, lint, typecheck, build, test) |
| `pnpm release`          | Build and publish (CI uses this; don't run manually)                       |

### Pre-commit / pre-push gates

- **Pre-commit** (husky): runs lint-staged — Prettier + ESLint on staged files only. Fast.
- **Pre-push** (husky): runs `pnpm validate:quick` — CI's fast checks (audit-peers, check-contrast, format:check, lint, typecheck). Takes under a minute. Build, tests and the Storybook and Angular example builds run in CI on the pull request; run `pnpm validate` to run all of them locally first.

If you need to push WIP for backup, skip the pre-push hook with `git push --no-verify`. Don't skip on `main` — broken main blocks the release workflow.

### Testing

Tests live alongside source as `*.test.ts`. Run them via `pnpm test` — uses [Web Test Runner](https://modern-web.dev/docs/test-runner/) + [@open-wc/testing](https://open-wc.org/docs/testing/testing-package/) in headless Chromium. CI installs Playwright's Chromium and runs the suite on every push and PR.

97 tests across all components today; numbers grow with every new component.

### Pre-commit hook

Husky 9 + lint-staged runs Prettier and ESLint on staged files. Configured at the workspace root.

## Releasing

Uses [Changesets](https://github.com/changesets/changesets).

```sh
# After making changes:
pnpm changeset      # describe the change interactively → creates a .changeset/*.md file
git commit -am "feat: …"
git push
```

On push to `main`, the **Release** workflow opens (or updates) a `chore(release): version packages` PR that bumps versions and updates changelogs. Merging that PR publishes the affected packages to npm. The **Docs** workflow also runs after CI passes on `main`, and republishes Storybook to GitHub Pages.

Version strategy:

- New packages → minor bump (start at `0.1.0`)
- Backwards-compatible features → minor
- Bug fixes → patch
- Breaking changes (in `0.x`) → minor; (in `1.x+`) → major

## Architectural notes

### Tokens as an optional peer

Every component declares `@mfp-design-system/tokens` as an _optional_ peer dependency. Components have fallback values in their CSS (`var(--color-brand-primary, #2563eb)`), so they look reasonable even without tokens loaded. Loading the tokens stylesheet gives them the canonical (and themable) look.

### Status colors are universal

`--color-status-{success,warning,error,info}` don't change across themes. Success is green everywhere; error is red. This represents _meaning_, not brand identity. The brand semantic layer is separate (`--color-brand-primary`).

### Native elements wherever possible

`<mfp-modal>` wraps `<dialog>` (free focus trap, scroll lock, top-layer rendering). `<mfp-select>` wraps `<select>` (free keyboard a11y + mobile-native pickers). `<mfp-accordion-item>` wraps `<details>` (free Enter/Space toggle + ARIA). The pattern is to let the browser do the heavy lifting and only style on top.

### Storybook resolves package imports to source

`apps/storybook/.storybook/main.ts` aliases every `@mfp-design-system/<name>` import to its `src/index.ts`. Same module always wins, no risk of `customElements.define()` being called twice from two different module instances (which used to crash the Themes showcase story).

## Consumer apps

The design system is consumed by Melissa's five apps:

- `melissapula.github.io` (Vue 3 + Vite) — personal portfolio
- `chrissys-studio` (Nuxt + Sanity + Stripe) — MFP Studios brand
- `fsbo-platform` (Nuxt, real estate) — Frula Homes
- `garage-sales` (Nuxt + Supabase + Mapbox + Sentry)
- `lessonforge/web` (Angular)

Bugs caught during real-app integration get regression tests + a memory note for future-me.

---

License: [MIT](./LICENSE)
