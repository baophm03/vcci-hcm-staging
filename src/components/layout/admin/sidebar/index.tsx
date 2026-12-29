"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGetApiV10Logo } from "@/api/vcci-news/endpoints/logo";
import type { Logo } from "@/api/vcci-news/models/logo";
import fallbackLogo from "@/assets/VCCI-HCM-logo-VN-2025.png";
import links from "@/links";
import { useSidebarStore } from "@/hooks/use-admin-sidebar";
import { cn } from "@/lib/utils";
import useUserStore from "@/store/useUserStore";
import { canAccessAny, getRoutePermissions } from "@/config/permissions";
import { ADMIN_NAVIGATION, NavItem } from "./constant";
import { ChevronDown } from "lucide-react";

type NavLeaf = NavItem & { href: string };
type LogoListEnvelope = {
  data?: {
    responseData?: {
      rows?: Logo[];
    };
  };
  responseData?: {
    rows?: Logo[];
  };
};

function selectLogo(response: unknown): Logo | null {
  const envelope = response as LogoListEnvelope | null;
  const responseData = envelope?.responseData ?? envelope?.data?.responseData;
  return responseData?.rows?.[0] ?? null;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const { close, isOpen } = useSidebarStore();
  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({});
  useUserStore((state) => state.appUser?.permissions);
  const { data: logo } = useGetApiV10Logo(
    {
      page: 1,
      pageSize: 1,
      sortField: "updated_at",
      sortOrder: "desc",
    },
    {
      query: {
        select: selectLogo,
      },
    }
  );

  const hasPermission = (href: string | undefined) => {
    const required = href ? getRoutePermissions(href) : undefined;
    return !required || canAccessAny(required);
  };

  const isItemActive = React.useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname]
  );

  const isGroupActive = (item: NavItem): boolean =>
    item.children?.some((child) =>
      child.href ? isItemActive(child.href) : isGroupActive(child)
    ) ?? false;

  const toggleGroup = (name: string) =>
    setExpandedGroups((previous) => ({ ...previous, [name]: !previous[name] }));

  const handleMobileNavigate = () => {
    if (window.innerWidth < 1024) close();
  };

  const filterNavigation = (items: NavItem[]): NavItem[] =>
    items.flatMap((item) => {
      if (item.href && !hasPermission(item.href)) return [];

      const children = item.children ? filterNavigation(item.children) : undefined;
      if (item.children && !children?.length) return [];

      return [{ ...item, children }];
    });

  const filteredNavigation = filterNavigation(ADMIN_NAVIGATION);

  const getNavigationLeaves = (item: NavItem): NavLeaf[] => {
    if (item.children) return item.children.flatMap(getNavigationLeaves);
    if (item.href) return [{ ...item, href: item.href }];
    return [];
  };

  const renderNavigationItem = (item: NavItem, depth = 0): React.ReactNode => {
    if (item.children) {
      const active = isGroupActive(item);
      const expanded = expandedGroups[item.name] ?? false;

      return (
        <div key={item.name}>
          <button
            type="button"
            onClick={() => isOpen && toggleGroup(item.name)}
            title={!isOpen ? item.name : undefined}
            className={cn(
              "flex w-full items-center rounded-xl text-sm font-medium transition-all duration-200",
              active
                ? "bg-[#063e8e] text-white"
                : "text-gray-700 hover:bg-white/85",
              isOpen ? "gap-3 px-4 py-3" : "mx-auto h-14 w-14 justify-center p-0"
            )}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {isOpen ? (
              <>
                <span className="min-w-0 flex-1 text-left">{item.name}</span>
                <ChevronDown
                  className={cn("h-4 w-4 shrink-0 transition-transform", expanded && "rotate-180")}
                />
              </>
            ) : null}
          </button>

          {isOpen && expanded ? (
            <div className="ml-5 mt-1.5 space-y-1.5 border-l border-[#d5e1f7] pl-3">
              {item.children.map((child) => renderNavigationItem(child, depth + 1))}
            </div>
          ) : null}
        </div>
      );
    }

    if (!item.href) return null;

    const active = isItemActive(item.href);

    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={handleMobileNavigate}
        title={!isOpen ? item.name : undefined}
        className={cn(
          "flex items-center rounded-xl text-sm font-medium transition-all duration-200",
          active
            ? "bg-[#063e8e] text-white"
            : "text-gray-700 hover:bg-white/85",
          isOpen ? "gap-3 px-4 py-3" : "mx-auto h-14 w-14 justify-center p-0"
        )}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {isOpen ? <span className="min-w-0 flex-1">{item.name}</span> : null}
      </Link>
    );
  };

  const renderSectionItems = (section: NavItem) => (
    <div className="space-y-3">
      {isOpen
        ? section.children?.map((item) => renderNavigationItem(item))
        : getNavigationLeaves(section).map((item) => {
          const active = isItemActive(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={handleMobileNavigate}
              title={item.name}
              className={cn(
                "mx-auto flex h-14 w-14 items-center justify-center rounded-xl transition-all duration-200",
                active
                  ? "bg-[#063e8e] text-white"
                  : "text-gray-700 hover:bg-white/85"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
            </Link>
          );
        })}
    </div>
  );

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-dvh border-r border-[#063e8e]/10 bg-gradient-to-b from-[#f6f9ff] via-[#edf4ff] to-[#f8fbff] shadow-md transition-all duration-300",
        isOpen ? "w-72 translate-x-0 lg:w-72" : "-translate-x-full lg:w-24 lg:translate-x-0"
      )}
    >
      <div className="flex h-full flex-col">
        <div className={cn("px-4 pb-3 pt-4", !isOpen && "px-3")}>
          <Link
            href="/admin"
            onClick={handleMobileNavigate}
            title={!isOpen ? "VCCI-HCM - Trang quản trị website" : undefined}
            className={cn(
              "flex items-center rounded-xl transition-colors hover:bg-white/70",
              isOpen ? "gap-3 px-2.5 py-2" : "justify-center p-1.5"
            )}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#063e8e]/10 bg-white">
              <Image
                src={logo?.logo_url ? links.resolveImageUrl(logo.logo_url) : fallbackLogo}
                alt={logo?.logo_name || "VCCI-HCM"}
                width={36}
                height={36}
                className="h-8 w-8 object-contain"
                priority
              />
            </span>
            {isOpen ? (
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-bold uppercase tracking-[0.16em] text-[#063e8e]">
                  VCCI-HCM
                </span>
                <span className="block truncate text-xs text-gray-500">
                  Trang quản trị website
                </span>
              </span>
            ) : null}
          </Link>
        </div>

        <nav
          className={cn(
            "scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-5 pt-5",
            !isOpen && "px-3"
          )}
        >
          {filteredNavigation.map((section, index) => (
            <div key={section.name} className="space-y-3">
              {index > 0 ? <div className="border-t border-[#063e8e]/10 pt-3" /> : null}
              {isOpen ? (
                <div className="flex items-center gap-2 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                  <section.icon className="h-3.5 w-3.5 text-[#063e8e]" />
                  {section.name}
                </div>
              ) : null}
              {renderSectionItems(section)}
            </div>
          ))}
        </nav>

        {/* Footer */}
        {isOpen ? (
          <div className="px-4 pb-5 pt-3 text-center text-xs text-gray-500">© 2026 VCCI-HCM</div>
        ) : null}
      </div>
    </aside>
  );
}
