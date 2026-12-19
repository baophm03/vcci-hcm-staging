type NamedItem = { name?: string | null; name_en?: string | null } | null | undefined;

export const pickLocalized = (vi: string | null | undefined, en: string | null | undefined, locale: string) => {
  const translated = locale === "en" ? en?.trim() : "";
  return translated || (vi ?? "");
};

export const localizedName = (item: NamedItem, locale: string) => pickLocalized(item?.name, item?.name_en, locale);

export const postLanguageFilter = (locale: string) => `language==${locale}`;

export const withPostLanguage = <T extends { filters?: string }>(params: T, locale: string): T => ({
  ...params,
  filters: [params.filters, postLanguageFilter(locale)].filter(Boolean).join(","),
});
