# npm Dependency Upgrade Plan

## Metadata

- Upgrade session: `498dc21a-e75b-495d-8e29-97724e9b5c77`
- Created: 2026-12-03 20:22:38
- Language: TypeScript
- Package manager: npm
- Scope: all outdated dependencies in the root package
- Root/package directory: `C:\Users\DIVYANSHU\OneDrive\Documents\WebDev\AWSReInvent\parallel-you`
- Monorepo: no
- Version-control branch requested: `appmod/typescript-upgrade-20261203202238`

## Upgrade sequence

The scanner found one root package. Its `.next` and `.next\types` discoveries contain no dependency groups and are not separate package projects. Package versions will be resolved by the dependency-upgrade tools at execution time; listed current versions are the manifest ranges.

1. **TypeScript migration** — `typescript` `^5.5.3` to `7.0.0-dev.20260707.2` (scanner target), using the required incremental 5.x → 6.x → 7.x compiler hops. `@types/node` `^20.14.10` is in the same scan group and will be upgraded as a separate package action, not passed with TypeScript to the group-upgrade tool.
2. **Native/runtime packages** — `sharp` `^0.33.4` to latest.
3. **Prisma packages** — `@prisma/client` `^5.17.0`, `prisma` `^5.17.0` to latest together.
4. **React/UI ecosystem group** — `@hookform/resolvers` `^3.9.0`; `@radix-ui/react-avatar` `^1.1.0`; `@radix-ui/react-dialog` `^1.1.1`; `@radix-ui/react-dropdown-menu` `^2.1.1`; `@radix-ui/react-label` `^2.1.0`; `@radix-ui/react-progress` `^1.1.0`; `@radix-ui/react-scroll-area` `^1.1.0`; `@radix-ui/react-select` `^2.1.1`; `@radix-ui/react-separator` `^1.1.0`; `@radix-ui/react-slider` `^1.2.0`; `@radix-ui/react-switch` `^1.1.0`; `@radix-ui/react-tabs` `^1.1.0`; `@radix-ui/react-tooltip` `^1.1.2`; `@tanstack/react-query` `^5.51.11`; `@types/react` `^19.0.0`; `@types/react-dom` `^19.0.0`; `framer-motion` `^11.3.8`; `lucide-react` `^0.408.0`; `next` `^15.1.0`; `next-auth` `^4.24.7`; `openai` `^4.52.7`; `react` `^19.0.0`; `react-dom` `^19.0.0`; `react-hook-form` `^7.52.1`; `recharts` `^2.12.7`; `sonner` `^1.5.0`; `zod` `^3.23.8`; `@playwright/test` `^1.45.3`; `@testing-library/react` `^16.0.0`. Follow the React, TanStack, Radix, and React Hook Form constraints in their guidance, including keeping React core together and Radix primitives lockstep.
5. **Type definitions** — `@types/bcryptjs` `^2.4.6` to latest.
6. **Type definitions** — `@types/uuid` `^10.0.0` to latest.
7. **CSS tooling** — `autoprefixer` `^10.4.19`, `postcss` `^8.4.39` to latest together.
8. **Runtime package** — `bcryptjs` `^2.4.3` to latest.
9. **Utility package** — `class-variance-authority` `^0.7.0` to latest.
10. **Date utility** — `date-fns` `^3.6.0` to latest.
11. **PDF package** — `jspdf` `^2.5.1` to latest.
12. **ID utility** — `nanoid` `^5.0.7` to latest.
13. **Tailwind utility** — `tailwind-merge` `^2.4.0` to latest.
14. **Tailwind CSS** — `tailwindcss` `^3.4.6` to latest.
15. **ID package** — `uuid` `^10.0.0` to latest.
16. **Test tooling** — `@testing-library/jest-dom` `^6.4.6`, `vitest` `^2.0.3` to latest together.
17. **Lint tooling** — `@typescript-eslint/eslint-plugin` `^7.16.0`, `@typescript-eslint/parser` `^7.16.0`, `eslint` `^8`, `eslint-config-next` `^15.1.0` to latest together.
18. **Vite React plugin** — `@vitejs/plugin-react` `^4.3.1` to latest; validate its bundler build if the workflow enables it.

## Baseline and completion gates

- Install dependencies using the TypeScript upgrade MCP tool.
- Capture compile baseline and upgrade-mode runtime baseline before changing dependency versions.
- Upgrade TypeScript incrementally before other package groups, compiling after each compiler hop.
- Process remaining package groups in the listed order, following all applicable guidance. Commit a successfully upgraded group using the designated version-control tool.
- Capture required post-upgrade compile and runtime results.
- Record blocked packages and unresolved issues in the final summary; do not silently skip failed groups.

## Initial validation context

Before this upgrade session, the application type-check, five unit tests, production build, and standalone runtime plan passed after app repairs. These are not substitutes for this session's upgrade-mode baseline.
