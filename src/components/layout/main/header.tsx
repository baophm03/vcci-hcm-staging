"use client";

import { LanguageSwitcher } from "./language-switcher";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import Image from "next/image";
import { Facebook, Linkedin, Menu, Twitter, X, Youtube } from "lucide-react";
import { Link } from "@/i18n/navigation";
const fallbackLogo = "/logo.png";
import links from "@/links";
import type { Logo } from "@/api/vcci-news/models/logo";
import MenuItem from "@/components/base/menu-item";
import { ZaloIcon, TiktokIcon } from "@/components/ui/icons";
import type { HeaderMenuItem } from "./menu-tree";

export type SocialLinkData = {
  key: string;
  url: string;
  iconKey: string;
};

type SocialItem = {
  key: string;
  url: string;
  icon: React.ReactNode;
};

type HeaderProps = {
  menuItems: HeaderMenuItem[];
  currentLogo: Pick<Logo, "logo_url" | "logo_name"> | null;
  socials: SocialLinkData[];
};


const fallbackSocials: SocialItem[] = [
  {
    key: "facebook",
    url: "https://www.facebook.com/VCCIHCMC/",
    icon: <Facebook size={13} />,
  },
  {
    key: "twitter",
    url: "https://twitter.com/VCCI_HCM",
    icon: <Twitter size={13} />,
  },
  {
    key: "youtube",
    url: "https://www.youtube.com/user/VCCIHCMC",
    icon: <Youtube size={13} />,
  },
  {
    key: "linkedin",
    url: "https://www.linkedin.com/company/vietnam-chamber-of-commerce-and-industry-ho-chi-minh-city-branch-vcci-hcm-?trk=biz-companies-cym",
    icon: <Linkedin size={13} />,
  },
];

const getSocialIcon = (key: string) => {
  const normalized = key.toLowerCase();
  if (normalized.includes("facebook"))
    return <Facebook size={13} />;
  if (normalized.includes("twitter") || normalized === "x") {
    return <Twitter size={13} />;
  }
  if (normalized.includes("youtube"))
    return <Youtube size={13} />;
  if (normalized.includes("linkedin"))
    return <Linkedin size={13} />;
  if (normalized.includes("zalo")) {
    return <ZaloIcon size={13} />;
  }
  if (normalized.includes("tiktok")) {
    return <TiktokIcon size={13} />;
  }
  return null;
};

function Header({ menuItems, currentLogo, socials }: HeaderProps) {
  const [toggleMenu, setToggleMenu] = useState(false);
  const [isTopBarHidden, setIsTopBarHidden] = useState(false);
  const router = useRouter();
  const t = useTranslations("Header");

  const handleDesktopMenuWheel = useCallback(
    (event: React.WheelEvent<HTMLElement>) => {
      const element = event.currentTarget;

      if (element.scrollWidth <= element.clientWidth) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      event.preventDefault();
      element.scrollLeft += event.deltaY;
    },
    [],
  );

  const socialLinks = useMemo(() => {
    const active = socials
      .map((item): SocialItem | null => {
        const icon = getSocialIcon(item.iconKey);
        return icon ? { key: item.key, url: item.url, icon } : null;
      })
      .filter((item): item is SocialItem => Boolean(item));

    return active.length ? active : fallbackSocials;
  }, [socials]);

  useEffect(() => {
    const handleScroll = () => {
      setIsTopBarHidden(window.scrollY > 0);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = toggleMenu ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [toggleMenu]);

  return (
    <header className="sticky top-0 z-50 shadow-[0_1px_0_rgba(15,23,42,0.05)]">
      <div
        className={`hidden w-full items-center justify-center overflow-hidden bg-[#25439a] ${isTopBarHidden ? "lg:hidden" : "h-10 lg:flex"
          }`}
      >
        <div className="mx-auto flex h-full w-full max-w-[1460px] items-center justify-between gap-6 px-6 xl:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 items-center justify-center rounded-[4px] bg-[#f2b500] px-4 shadow-[inset_0_-1px_0_rgba(0,0,0,0.15)]">
              <Link
                className="text-[13px] font-semibold leading-none text-[#15357a] transition hover:opacity-85"
                href="https://vccihcm.vn/dang-ky"
              >
                {t("registerMember")}
              </Link>
            </div>
            <Link
              className="px-3 py-1 text-[13px] font-medium text-white transition hover:opacity-80"
              href="https://vccihcm.vn/lien-he"
            >
              {t("contact")}
            </Link>
            <Link
              className="px-3 py-1 text-[13px] font-medium text-white transition hover:opacity-80"
              href="/so-do-to-chuc"
            >
              {t("orgChart")}
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <input
              className="h-7 w-44 rounded-[4px] border border-[#3a57b4] bg-[#3554b7] px-3 text-[13px] text-white outline-none placeholder:text-[13px] placeholder:text-[#b5c4ff]"
              type="text"
              placeholder={t("search")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value =
                    (e.currentTarget as HTMLInputElement).value || "";
                  const encoded = encodeURIComponent(value);
                  router.push(`/search?q=${encoded}&page=1`);
                }
              }}
            />

            <div className="flex items-center gap-2">
              {socialLinks.map((item) => (
                <a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex size-[22px] items-center justify-center rounded-full bg-white text-[#2f57ff] transition hover:opacity-80"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-20 w-full max-w-[1460px] items-center justify-between gap-10 px-6 xl:px-8">
          <Link
            href="/"
            className="flex w-[136px] shrink-0 items-center xl:w-[152px]"
          >
            <Image
              width={108}
              height={40}
              className="h-auto max-h-10 w-[108px] object-contain"
              src={currentLogo?.logo_url ? links.resolveImageUrl(currentLogo.logo_url) : fallbackLogo}
              alt={currentLogo?.logo_name || "VCCI-HCM"}
              priority
            />
          </Link>

          <div className="hidden min-w-0 flex-1 justify-end pl-6 lg:flex xl:pl-10">
            <nav
              className="header-menu-scroll min-w-0 max-w-full overflow-x-auto overflow-y-hidden"
              onWheel={handleDesktopMenuWheel}
            >
              <div className="flex w-max min-w-full items-center justify-end gap-4 whitespace-nowrap pr-1 xl:gap-6">
                {menuItems.map((category) => (
                  <MenuItem
                    key={category.id}
                    title={category.name}
                    link={category.url}
                    items={category.children.map((child) => ({
                      title: child.name,
                      link: child.url,
                    }))}
                  />
                ))}
              </div>
            </nav>
          </div>

          <button
            onClick={() => setToggleMenu((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-[#163b73] transition hover:bg-slate-50 lg:hidden"
            aria-label={t("openMenu")}
          >
            {toggleMenu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-60 bg-white transition-all duration-300 lg:hidden ${toggleMenu
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0"
          }`}
      >
        <div className="flex h-full flex-col overflow-hidden">
          <div className="sticky top-0 z-10 flex h-[78px] shrink-0 items-center justify-between border-b border-slate-100 bg-white px-6 shadow-[0_1px_0_rgba(15,23,42,0.04)]">
            <Link
              href="/"
              className="flex w-[136px] shrink-0 items-center"
              onClick={() => setToggleMenu(false)}
            >
              <Image
                width={108}
                height={40}
                className="h-auto max-h-10 w-[108px] object-contain"
                src={currentLogo?.logo_url ? links.resolveImageUrl(currentLogo.logo_url) : fallbackLogo}
                alt={currentLogo?.logo_name || "VCCI-HCM"}
                priority
              />
            </Link>
            <button
              onClick={() => setToggleMenu(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-[#163b73] transition hover:bg-slate-50"
              aria-label={t("closeMenu")}
            >
              <X size={18} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
            <div className="mb-3">
              <LanguageSwitcher variant="mobile" onSwitched={() => setToggleMenu(false)} />
            </div>
            <input
              className="h-11 w-full shrink-0 rounded-md border border-slate-200 px-4 text-sm outline-none placeholder:text-slate-400 focus:border-[#2f57ff]"
              type="text"
              placeholder={t("search")}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const value =
                    (e.currentTarget as HTMLInputElement).value || "";
                  const encoded = encodeURIComponent(value);
                  router.push(`/search?q=${encoded}&page=1`);
                  setToggleMenu(false);
                }
              }}
            />

            <div className="pb-6">
              {menuItems.map((category) => (
                <div
                  key={category.id}
                  className="border-t border-slate-100 first:border-t-0"
                >
                  <Link
                    href={category.url || "#"}
                    className="block px-5 py-3 text-[15px] font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#2f57ff]"
                    onClick={() => setToggleMenu(false)}
                  >
                    {category.name}
                  </Link>
                  {category.children.length > 0 ? (
                    <div className="pb-2 pl-8 pr-5">
                      {category.children.map((child) => (
                        <Link
                          key={child.id}
                          href={child.url || "#"}
                          className="block py-2 text-sm text-slate-500 transition hover:text-[#2f57ff]"
                          onClick={() => setToggleMenu(false)}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
