import type { Metadata } from "next";
import links from "@links/index";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { getDynamicPostExcerpt, getDynamicPostSeoImage, stripHtml } from "./helpers";

const SITE_NAME = "VCCI HCM";
const SITE_DESCRIPTION = "Liên đoàn Thương mại và Công nghiệp Việt Nam - Chi nhánh khu vực TP.HCM";

export const toAbsoluteUrl = (path: string) => `${(links.siteURL || "").replace(/\/+$/, "")}${path}`;

/**
 * Build an absolute og:image URL. Relative paths (e.g. "/thumbnail.png") are
 * resolved against the site origin so social crawlers always receive an
 * absolute URL. Absolute URLs are returned as-is.
 */
function toAbsoluteSeoImageUrl(imageUrl: string): string {
  if (!imageUrl) return "";
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return toAbsoluteUrl(`${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`);
}

/**
 * Verify that a remote image URL actually serves an image (not an HTML 404
 * page or redirect). Returns true for relative paths and on network errors
 * (benefit of the doubt) so we only fall back when we're certain the URL is
 * not an image.
 */
async function isRemoteImageValid(url: string): Promise<boolean> {
  if (!url || !/^https?:\/\//i.test(url)) return true;

  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
      redirect: "follow",
    });

    // If the server rejects HEAD, give the benefit of the doubt
    if (!response.ok) return true;

    const contentType = response.headers.get("content-type") ?? "";
    return contentType.startsWith("image/");
  } catch {
    return true;
  }
}

export function buildPageMetadata(path: string, title?: string | null, description?: string | null): Metadata {
  return {
    title: title || SITE_NAME,
    description: description || SITE_DESCRIPTION,
    alternates: { canonical: toAbsoluteUrl(path) },
  };
}

export async function buildPostMetadata(path: string, post: DynamicPostItem): Promise<Metadata> {
  const title = post.title;
  const description =
    stripHtml(post.summary) ||
    getDynamicPostExcerpt(post).slice(0, 160) ||
    "Tin tức từ VCCI HCM";
  const rawImageUrl = getDynamicPostSeoImage(post);
  const imageUrl = toAbsoluteSeoImageUrl((await isRemoteImageValid(rawImageUrl)) ? rawImageUrl : "/thumbnail.png");
  const articleUrl = toAbsoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: articleUrl },
    openGraph: {
      title,
      description,
      url: articleUrl,
      siteName: SITE_NAME,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      locale: "vi_VN",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
