import { getApiV10PostResolveAlias } from "@/api/vcci-news/endpoints/post";
import { LEGACY_ID_MAP, LEGACY_SLUG_MAP } from "@/lib/legacy-redirect-map";

const fetchAliasSlug = async (path: string) => {
  const response = await getApiV10PostResolveAlias({ path }).catch(() => null);
  return response?.responseData?.slug || null;
};

/** Dự phòng khi backend bản cũ chưa có API tra alias: map tĩnh, rồi tới slug nằm trong chính URL */
const guessSlug = (path: string): string | null => {
  const id = path.match(/^\/\?p=(\d+)$/)?.[1];
  if (id) return LEGACY_ID_MAP[id] ?? null;

  const segments = path.replace(/\.html$/i, "").split("/").filter(Boolean);
  const endsWithId = segments.length >= 3 && /^\d+$/.test(segments.at(-1) ?? "");
  const slug = segments.at(endsWithId ? -2 : -1);
  return slug ? LEGACY_SLUG_MAP[slug] ?? slug : null;
};

/** URL WordPress cũ ("/danh-muc/ten-bai/123", "/ten-bai.html", "/?p=123") → slug hiện tại của bài */
export const resolveLegacyPostSlug = async (path: string): Promise<string | null> =>
  (await fetchAliasSlug(path)) ?? guessSlug(path);
