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

export const postPath = (slug?: string | null, fallback = "#") => {
  const trimmed = (slug ?? "").trim();
  return trimmed ? `/${trimmed}` : fallback;
};
