import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["vi", "en"],
  defaultLocale: "vi",
  localePrefix: "as-needed",
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

export const isLocale = (value: unknown): value is Locale =>
  routing.locales.includes(value as Locale);

export const toLocale = (value: unknown): Locale =>
  isLocale(value) ? value : routing.defaultLocale;
