export const PAGE_PATH_PATTERN = /^\/[a-zA-Z0-9\-_.~]+$/;

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export const normalizePath = (value?: string | null) => {
  const trimmed = (value ?? "").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "/";
};

export const toAccessPath = (segments: string[] = []) => normalizePath(segments.join("/"));

export const toPagePath = (value?: string | null) => {
  const trimmed = (value ?? "").trim();
  if (!trimmed || trimmed.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return "";
  const lastSegment = safeDecode(trimmed.split(/[?#]/)[0].split("/").filter(Boolean).at(-1) ?? "").trim();
  return lastSegment ? `/${lastSegment}` : "";
};

export const MARKET_PROFILE_PATH = "/ho-so-thi-truong";

export const countryPath = (slug: string) => `${MARKET_PROFILE_PATH}/${slug}`;

/** Slug quốc gia của `.../ho-so-thi-truong/<slug>`; đường dẫn khác trả chuỗi rỗng. */
export const toCountrySlug = (accessPath: string) => {
  const segments = accessPath.split("/").filter(Boolean);
  return segments.length > 1 && `/${segments.at(-2)}` === MARKET_PROFILE_PATH ? toPagePath(accessPath).slice(1) : "";
};

/** Khớp đúng đường dẫn hoặc trang con; `/su-kien-doi-tac` không tính là con của `/su-kien`. */
export const isPathActive = (pathname: string, link: string) =>
  pathname === link || pathname.startsWith(`${link}/`);

export const postPath = (slug?: string | null, fallback = "#") => {
  const trimmed = (slug ?? "").trim();
  return trimmed ? `/${trimmed}` : fallback;
};
