"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

function FlagIcon({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex h-[12px] w-[18px] shrink-0 overflow-hidden rounded-[2px]">
      {locale === "vi" ? (
        <svg viewBox="0 0 30 20" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <rect width="30" height="20" fill="#DA251D" />
          <polygon
            points="15,4 16.35,8.15 20.71,8.15 17.18,10.71 18.53,14.85 15,12.29 11.47,14.85 12.82,10.71 9.29,8.15 13.65,8.15"
            fill="#FFFF00"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 30 20" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
          <rect width="30" height="20" fill="#012169" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" strokeWidth="4" />
          <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="2" />
          <path d="M15,0 v20 M0,10 h30" stroke="#fff" strokeWidth="6" />
          <path d="M15,0 v20 M0,10 h30" stroke="#C8102E" strokeWidth="4" />
        </svg>
      )}
    </span>
  );
}

export function LanguageSwitcher({ variant = "topbar", onSwitched }: { variant?: "topbar" | "mobile"; onSwitched?: () => void }) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Language");
  const [isPending, startTransition] = useTransition();

  const switchLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    // Đọc query lúc click để không phải dùng useSearchParams (tránh bắt layout phải bọc Suspense).
    const search = typeof window === "undefined" ? "" : window.location.search;
    startTransition(() => {
      router.replace(`${pathname}${search}`, { locale: nextLocale });
      onSwitched?.();
    });
  };

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn("flex items-center", variant === "topbar" ? "gap-1" : "gap-2", isPending && "opacity-60")}
    >
      {routing.locales.map((item) => {
        const active = item === locale;
        return (
          <button
            key={item}
            type="button"
            lang={item}
            title={t(item)}
            aria-pressed={active}
            disabled={isPending}
            onClick={() => switchLocale(item)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[4px] font-semibold uppercase transition",
              variant === "topbar"
                ? cn("h-7 px-2 text-[12px]", active ? "bg-white/15 text-white" : "text-white/70 hover:text-white")
                : cn(
                    "h-9 border px-3 text-[13px]",
                    active ? "border-[#2f57ff] bg-[#2f57ff]/5 text-[#2f57ff]" : "border-slate-200 text-slate-600 hover:bg-slate-50",
                  ),
            )}
          >
            <FlagIcon locale={item} />
            {item}
          </button>
        );
      })}
    </div>
  );
}
