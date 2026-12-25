import Links from "@/links";

/**
 * Helpers dùng chung cho các component hiển thị post (home, sections...).
 * Toàn bộ là hàm thuần — an toàn khi dùng ở cả Server Components và client.
 */

/** Resolve URL asset (thumbnail...) qua Links.resolveImageUrl, fallback mặc định. */
export const resolveAssetUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return "/thumbnail.png";
  return Links.resolveImageUrl(trimmed);
};

/** Resolve a post card image: explicit thumbnail first, then the first image in post content. */
export const resolvePostThumbnail = (post?: {
  thumbnail?: { path?: string | null; original?: string | null } | null;
  content?: string | null;
  summary?: string | null;
  content_structure?: { post_content?: Array<{ content?: string | null }> | null } | null;
} | null) => {
  if (!post) return resolveAssetUrl();

  const thumbnail = post.thumbnail?.path ?? post.thumbnail?.original;
  if (thumbnail?.trim()) return resolveAssetUrl(thumbnail);

  const sections = post.content_structure?.post_content ?? [];
  const htmlCandidates = [post.content, ...sections.map((section) => section?.content), post.summary];
  for (const html of htmlCandidates) {
    if (!html) continue;
    const match = html.match(/<img\b[^>]*?src\s*=\s*["']([^"']+)["']/i);
    const imageUrl = match?.[1]?.trim();
    if (imageUrl) return resolveAssetUrl(imageUrl);
  }

  return resolveAssetUrl();
};

/** Bỏ caption/figure/img/tags + entities, trả text thuần dùng cho excerpt. */
export const stripHtml = (raw?: string | null) =>
  (raw ?? "")
    .replace(/\[caption[^\]]*\].*?\[\/caption\]/gi, "")
    .replace(/<figure[^>]*>.*?<\/figure>/gi, "")
    .replace(/<img[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&(?:quot|ldquo|rdquo|#34|#8220|#8221);/g, '"')
    .replace(/&(?:apos|lsquo|rsquo|#0?39|#8216|#8217);/g, "'")
    .replace(/&(?:ndash|#8211);/g, "–")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
