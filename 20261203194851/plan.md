# TypeScript Package Upgrade Plan

- Session ID: `3aa33ffd-130c-4f71-9308-53f4f98718cf`
- Plan created: 2026-12-03 19:48:51
- Target branch: `appmod/typescript-upgrade-20261203194851`
- Language: TypeScript
- Package manager: npm
- Scope: all outdated dependencies in the root package
- Monorepo: no
- TypeScript migration needed: yes, from 5.5.3 to 7.0.0-dev.20260707.2
- Validation flags: bundler build validation disabled; npm audit disabled

The dependency scan did not return per-package registry target versions. Targets below are
the latest compatible versions resolved by the dependency-upgrade tools at execution time.
Manifest version ranges are the starting declarations.

## Upgrade order and groups

The scan identified the following groups. Framework-specific instructions may split a scanned
group into smaller execution groups to preserve React/TanStack/Radix compatibility and ordering.

1. **TypeScript compiler and Node types** — `@types/node` (`^20.14.10`), `typescript` (`^5.5.3`).
   Migrate TypeScript incrementally through the required majors to 7.0.0-dev.20260707.2.
2. **Native image package** — `sharp` (`^0.33.4`).
3. **Prisma packages** — `@prisma/client` (`^5.17.0`), `prisma` (`^5.17.0`).
4. **React/UI ecosystem scan group** — `@hookform/resolvers` (`^3.9.0`), `@radix-ui/react-avatar` (`^1.1.0`), `@radix-ui/react-dialog` (`^1.1.1`), `@radix-ui/react-dropdown-menu` (`^2.1.1`), `@radix-ui/react-label` (`^2.1.0`), `@radix-ui/react-progress` (`^1.1.0`), `@radix-ui/react-scroll-area` (`^1.1.0`), `@radix-ui/react-select` (`^2.1.1`), `@radix-ui/react-separator` (`^1.1.0`), `@radix-ui/react-slider` (`^1.2.0`), `@radix-ui/react-switch` (`^1.1.0`), `@radix-ui/react-tabs` (`^1.1.0`), `@radix-ui/react-tooltip` (`^1.1.2`), `@tanstack/react-query` (`^5.51.11`), `@types/react` (`^19.0.0`), `@types/react-dom` (`^19.0.0`), `framer-motion` (`^11.3.8`), `lucide-react` (`^0.408.0`), `next` (`^15.1.0`), `next-auth` (`^4.24.7`), `openai` (`^4.52.7`), `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `react-hook-form` (`^7.52.1`), `recharts` (`^2.12.7`), `sonner` (`^1.5.0`), `zod` (`^3.23.8`), `@playwright/test` (`^1.45.3`), `@testing-library/react` (`^16.0.0`).
5. **Bcrypt type definitions** — `@types/bcryptjs` (`^2.4.6`).
6. **UUID type definitions** — `@types/uuid` (`^10.0.0`).
7. **PostCSS packages** — `autoprefixer` (`^10.4.19`), `postcss` (`^8.4.39`).
8. **Bcrypt** — `bcryptjs` (`^2.4.3`).
9. **Class variance utilities** — `class-variance-authority` (`^0.7.0`).
10. **Date utilities** — `date-fns` (`^3.6.0`).
11. **PDF package** — `jspdf` (`^2.5.1`).
12. **ID generator** — `nanoid` (`^5.0.7`).
13. **Tailwind class merging** — `tailwind-merge` (`^2.4.0`).
14. **Tailwind CSS** — `tailwindcss` (`^3.4.6`).
15. **UUID** — `uuid` (`^10.0.0`).
16. **Testing packages** — `@testing-library/jest-dom` (`^6.4.6`), `vitest` (`^2.0.3`).
17. **ESLint packages** — `@typescript-eslint/eslint-plugin` (`^7.16.0`), `@typescript-eslint/parser` (`^7.16.0`), `eslint` (`^8`), `eslint-config-next` (`^15.1.0`).
18. **Vite React plugin** — `@vitejs/plugin-react` (`^4.3.1`).

## Required workflow

1. Prepare the version-control branch.
2. Install dependencies and record compile and runtime baselines before upgrades.
3. Upgrade TypeScript first via its incremental migration guide, then process dependency groups
   in scan order subject to the applicable React, TanStack, Radix, and React Hook Form guidance.
4. After every successful dependency group, commit using the workspace version-control tool.
5. Run required post-upgrade compile and runtime validations.
6. Verify/commit final changes and generate the upgrade summary.

## Compatibility guidance

- React core packages are upgraded together and must remain on the same React major.
- TanStack packages remain within their own product-family version lines and run after React.
- All manifest Radix packages must upgrade together as a Radix-only set; do not include unrelated
  React ecosystem packages in that set.
- React Hook Form and its present `@hookform/*` companions run after React.
- No source/package changes have been made yet.
