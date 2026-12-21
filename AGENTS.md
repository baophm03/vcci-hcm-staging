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

## CMS page_config / header
- `page_configs.type`: `designed | information | news`; `path` only 1 level (`/abc`), enforced in admin form, BE Joi + service, and DB CHECK + unique index (migration `007_page_config_types_single_path.sql`).
- Header categories (`/admin/header-config`) are only a list of links: no type ("Thể loại"), `url` typed directly in the form (auto-filled `/<slug>`, may be `/` or `https://...`), every root item is shown in the menu, only roots can have children. Column `categories.type` was dropped (migration `008_drop_categories_type.sql`).

## Public pages render on the server (SEO)
- Public pages fetch CMS data in Server Components with plain orval functions (`getApiV10Post(...)`, `.catch(() => null)`); do NOT use `useGet...` / `useQuery` for page content. Client components only for real interaction (Swiper, tabs, menu toggle, calendar, forms with mutations) and receive data via props.
- Filter / search / pagination are URL-driven: server reads `searchParams` (`readPageParam` / `readSearchParam` in `src/lib/utils/search-params.ts`), UI uses links:
  - Pagination: `LinkPagination` (`components/base/link-pagination`, pass locale-less `pathname` + `query`). `Pagination` (`components/base/pagination`, callback) is for admin / client state only. Shared page-number logic: `getDisplayedPages` in `src/lib/utils/pagination.ts`.
  - Sidebar search: `SidebarSearchForm` (`components/shared/sidebar-search-form`, `next/form` + `getPathname` for locale; `keepParams` keeps other filters).
  - Other filters (e.g. year on `/news`): `<Link href={{ pathname, query }}>` from `@/i18n/navigation`.
- `[...slug]/page.tsx` only has `generateMetadata` + `Page`, both `switch (route.kind)` on `resolveRoute(routePath, locale)` (`templates/resolve-route.ts`, React.cache, self-contained). Rule: take the LAST URL segment → (1) news post with `slug==segment` → detail; (2) else page_config `path==/segment` (paths are single-level `/abc`, unique): `designed` → renderer in `designed-pages` by slug, `information` → latest attached post, `news` → list of attached posts; else notFound. Header categories never affect routing (only used for the page's sub-menu). SEO builders (`buildPageMetadata`, `buildPostMetadata`, og:image check) in `templates/seo.ts`. Keep fetch helpers private inside the file that uses them; only extract when 2+ routes share them; designed pages in `[...slug]/designed-pages/`: one kebab-case folder per page (`<name>/index.tsx`, page-only components in `<name>/_components/`); `metadata.ts` = slug → title/description (also used by `sitemap.ts`); `index.tsx` = slug → render (typed by `DesignedPageSlug`, so both maps must have the same keys) + `getDesignedPage(slug)`. Render ctx: pageConfig, post, category, allCategories, pathname, searchParams.
- Layout data: `[locale]/(main)/layout.tsx` calls the logo / site-information APIs directly and passes `menuItems`, `currentLogo`, `socials` to `Header` / `Footer` (client) as props; menu tree built by `components/layout/main/menu-tree.ts`. Only `loadCategoryRows` lives in `src/lib/server/cms.ts` (React.cache) because both the layout and `resolve-route.ts` need categories in the same request.
- `[...slug]/templates/helper.ts`: pure helpers only (no API calls) — map raw post (`mapPost`), paths (`normalizePath`, `getSlugFromPath`, `buildDynamicPostHref`), post display (`findDisplayPageForPost`, `getDynamicPostSeoImage`, `getDynamicPostExcerpt`, `stripHtml`), sub-menu (`buildDynamicCategoryMenu`).
- Image with onError fallback in server components: `components/shared/fallback-image.tsx`.
- `<style jsx>` only works in client components; in server components use a plain `<style>`.
- `[locale]/(main)/loading.tsx` gives instant navigation; side effect: `notFound()` after streaming starts returns HTTP 200 + `noindex` instead of 404.
