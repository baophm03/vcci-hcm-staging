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
- CMS data: `name_en` / `description_en` on header_configs & page_configs (`localizedName` in `src/lib/i18n/localize.ts`, falls back to vi); posts have `language` (`vi|en`); public post lists must add `postLanguageFilter(locale)` / `withPostLanguage(...)`.

## CMS page_config / header_config
- Thuật ngữ trên UI admin (giữ thống nhất): **Slug** = định danh 1 segment, không có "/" (post.slug, tag.slug; ô nhập hiện "/" phía trước cho bài viết); **Đường dẫn trang** = `page_configs.path` "/abc"; **Đường dẫn bài viết** = "/<slug>"; **Liên kết** = link tự do, có thể ra ngoài (header url, quảng cáo, mạng xã hội, video, website). Không dùng "link", "Link URL", "Đường link", "URL" trên UI.
- **Đường dẫn (tất cả đều là path có "/" đầu, helper ở `src/lib/utils/route-path.ts`)**: (a) *đường dẫn truy cập* = URL người dùng vào, nhiều cấp tự do (`/hoat-dong/tin-tuc`, `/abc/xyz` → notFound), KHÔNG redirect; (b) *đường dẫn trang* = `page_configs.path`, 1 cấp `/abc`, unique, là định danh trang = segment cuối của đường dẫn truy cập (`toPagePath`) → query BE; (c) *đường dẫn bài viết* = `/<post.slug>` (`postPath`); các view item của bài viết (card trang chủ, events calendar, mock) đặt tên field là `path`, không dùng `externalLink`. Bài tin tức và trang dùng chung không gian 1 cấp: BE chặn trùng `"/" + posts.slug` ↔ `page_configs.path` (pageConfigService + postService → 409). Canonical của trang = `page_config.path`, của bài = `/<slug>`.
- `page_configs.type`: `designed | custom | information | news` (`custom` = trang tự thiết kế, chưa có logic: resolveRoute trả notFound, sitemap bỏ qua); `path` only 1 level (`/abc`), enforced in admin form, BE Joi + service, and DB CHECK + unique index (migration `007_page_config_types_single_path.sql`).
- Header config (`/admin/header-config`, DB `header_configs`, API `/api/v1.0/headerConfig` + `/headerConfig/tree`, orval `endpoints/header-config.ts`, permission `HEADER_CONFIGS`) is only a list of menu links (`name` + `url`, no slug, no type): `url` is a link, not a path (may be `/`, a multi-level access path, or `https://...`), auto-filled `/<slug of name>` in the form, every root item is shown in the menu, only roots can have children. History: table was `categories` (renamed + `category_tags` / `post_categories` dropped in `010_rename_categories_to_header_configs.sql`), `type` dropped in `008`, `slug` dropped in `009`. Do not call it "category" in new code (route types: `HeaderConfigRouteItem`, `headerItem` / `headerItems`, sub-menu `buildHeaderSubMenu` → `HeaderSubMenu` in `components/base/header-sub-menu`; server loader `loadHeaderConfigRows`; offline fallback `mockdata/header-config-rows.ts`).

## Public pages render on the server (SEO)
- Public pages fetch CMS data in Server Components with plain orval functions (`getApiV10Post(...)`, `.catch(() => null)`); do NOT use `useGet...` / `useQuery` for page content. Client components only for real interaction (Swiper, tabs, menu toggle, calendar, forms with mutations) and receive data via props.
- Filter / search / pagination are URL-driven: server reads `searchParams` (`readPageParam` / `readSearchParam` in `src/lib/utils/search-params.ts`), UI uses links:
  - Pagination: `LinkPagination` (`components/base/link-pagination`, pass locale-less `pathname` + `query`). `Pagination` (`components/base/pagination`, callback) is for admin / client state only. Shared page-number logic: `getDisplayedPages` in `src/lib/utils/pagination.ts`.
  - Sidebar search: `SidebarSearchForm` (`components/shared/sidebar-search-form`, `next/form` + `getPathname` for locale; `keepParams` keeps other filters).
  - Other filters (e.g. year on `/news`): `<Link href={{ pathname, query }}>` from `@/i18n/navigation`.
- `[...path]/page.tsx` (`params.path` = segments of the access path) only has `generateMetadata` + `Page`, both `switch (route.kind)` on `resolveRoute(accessPath, locale)` (`templates/resolve-route.ts`, React.cache, self-contained). Rule: page path = last segment (`/tin-tuc`) → (1) news post with `"/" + slug == pagePath` → detail; (2) else page_config `path==pagePath`: `designed` → renderer in `designed-pages` by page path, `information` → latest attached post, `news` → list of attached posts; else notFound. Header config never affects routing (only used for the page's sub-menu). SEO builders (`buildPageMetadata`, `buildPostMetadata`, og:image check) in `templates/seo.ts`. Keep fetch helpers private inside the file that uses them; only extract when 2+ routes share them; designed pages in `[...path]/designed-pages/`: one kebab-case folder per page (`<name>/index.tsx`, page-only components in `<name>/_components/`); `metadata.ts` = page path (`"/an-pham"`) → title/description (sitemap lists pages from page_configs, not from this map); `index.tsx` = page path → render (typed by `DesignedPagePath`, so both maps must have the same keys) + `getDesignedPage(pagePath)`. Render ctx: pageConfig, post, headerItem, headerItems, pathname (= access path, keeps pagination on the URL the user is on), searchParams.
- Layout data: `[locale]/(main)/layout.tsx` calls the logo / site-information APIs directly and passes `menuItems`, `currentLogo`, `socials` to `Header` / `Footer` (client) as props; menu tree built by `components/layout/main/menu-tree.ts`. Only `loadHeaderConfigRows` lives in `src/lib/server/cms.ts` (React.cache) because both the layout and `resolve-route.ts` need header config rows in the same request.
- `[...path]/templates/helpers.ts`: pure helpers only (no API calls) — map raw post (`mapPost`), post display (`findDisplayPageForPost`, `getDynamicPostSeoImage`, `getDynamicPostExcerpt`, `stripHtml`), sub-menu (`buildHeaderSubMenu`). Path helpers live in `src/lib/utils/route-path.ts` (`normalizePath`, `toAccessPath`, `toPagePath`, `postPath`, `PAGE_PATH_PATTERN`); `cms-slug.ts` only generates slugs: call `toCmsSlug` directly, do not add per-module wrappers (`toSlug`, `slugifyTag`...).
- Image with onError fallback in server components: `components/shared/fallback-image.tsx`.
- `<style jsx>` only works in client components; in server components use a plain `<style>`.
- `[locale]/(main)/loading.tsx` gives instant navigation; side effect: `notFound()` after streaming starts returns HTTP 200 + `noindex` instead of 404.

## Public homepage image ratios
- Keep one consistent ratio per image role. Do not switch the same role to another ratio by breakpoint unless the design explicitly creates a separate layout variant.
- Advertisements beside the **Tin tức** section use **3:2** (`aspect-[3/2]`) on every breakpoint.
- Article images on the public homepage use **16:9** (`aspect-[16/9]`) everywhere: featured news, news lists, events, training events, media support cards, and their skeleton placeholders.
- Use Next.js `Image` dimensions that match the 16:9 or 3:2 container (for example `720x405` for 16:9). Use `object-cover` to crop source images consistently.
- Small article cards should use a larger 16:9 image area (about `128px` desktop / `112px` mobile) and smaller title text (`text-[14px]` or lower) instead of shrinking the title around a tiny image.
- Do not reintroduce fixed-height article images when the responsive container can preserve the standard ratio.
- The full image-ratio standard is documented in `docs/public-homepage-image-ratios.md`; agent rules are in `.agent/rules.md`.

## Sitemap
- `/sitemap.xml` = index (`src/app/sitemap.xml/route.ts`) listing `/sitemaps/sitemap/{id}.xml` generated by `src/app/sitemaps/sitemap.ts` (`generateSitemaps`: id 0 = static + page_configs, id ≥1 = 2000 posts each). Do not move `sitemap.ts` back to `src/app/` (Next errors: route/metadata conflict at `/sitemap.xml`). Next 16 passes `id` as `Promise<string>`.
