type NamedItem = { name?: string | null; name_en?: string | null } | null | undefined;

/** Chọn bản dịch tiếng Anh khi locale là "en" và có dữ liệu, ngược lại fallback về tiếng Việt. */
export const pickLocalized = (vi: string | null | undefined, en: string | null | undefined, locale: string) => {
  const translated = locale === "en" ? en?.trim() : "";
  return translated || (vi ?? "");
};

export const localizedName = (item: NamedItem, locale: string) => pickLocalized(item?.name, item?.name_en, locale);

/** Điều kiện lọc bài viết theo ngôn ngữ (cú pháp filters của BE). */
export const postLanguageFilter = (locale: string) => `language==${locale}`;

/** Gắn thêm điều kiện ngôn ngữ vào params danh sách bài viết. */
export const withPostLanguage = <T extends { filters?: string }>(params: T, locale: string): T => ({
  ...params,
  filters: [params.filters, postLanguageFilter(locale)].filter(Boolean).join(","),
});
