# vcci-news-frontend

## Verify
- Typecheck: `npx tsc --noEmit -p .` (ignore errors under `.next/`)
- Lint: `npx eslint <files>` (repo has pre-existing react-hooks / no-explicit-any errors)
- Dev without regenerating API: `npx next dev --turbopack -p 3005` (`pnpm dev` runs orval first and needs the backend swagger)

## i18n (next-intl, pattern from D:\WFH\meu)
- Locales `vi` (default, no URL prefix) and `en` (`/en/...`): `src/i18n/routing.ts`, messages in `src/i18n/messages/{vi,en}.json`.
- Public pages live in `src/app/[locale]/(main)`; admin stays in `src/app/admin` (not localized).
- In public pages use `Link`/`useRouter`/`usePathname` from `@/i18n/navigation`, not `next/link` / `next/navigation`.
- `src/proxy.ts` runs legacy WordPress redirects first, then the next-intl middleware.
- CMS data: `name_en` / `description_en` on categories & page_configs (`localizedName` in `src/lib/i18n/localize.ts`, falls back to vi); posts have `language` (`vi|en`); public post lists must add `postLanguageFilter(locale)` / `withPostLanguage(...)`.
