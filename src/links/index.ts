export const resolveImageUrl = (path?: string | null) => {
  const trimmed = path?.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;
  return `${links.imageEndpoint}${trimmed.replace(/^\/+/, "")}`;
};

const links = {
  resolveImageUrl,
  analyticsGoogle: "G-C9TEK9BS4C",
  siteURL: process.env.NEXT_PUBLIC_FRONTEND_HOST || "https://vcci-hcm.org.vn",
  apiEndpoint: process.env.NEXT_PUBLIC_BACKEND_HOST || "https://vcci-hcm.org.vn",
  imageEndpoint: `${process.env.NEXT_PUBLIC_BACKEND_HOST}/uploads/}` || "https://vcci-hcm.org.vn/uploads/",
};

export default links;