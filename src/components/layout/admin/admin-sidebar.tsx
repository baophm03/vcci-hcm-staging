"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  ChevronDown,
  FileStack,
  ImagePlus,
  Layers,
  LayoutDashboard,
  Mail,
  Megaphone,
  Network,
  Newspaper,
  Settings,
  Sparkles,
  Tags,
  UserCog,
  Shield,
  Video,
  Handshake,
  Building2,
} from "lucide-react";
import { useSidebarStore } from "@/hooks/use-admin-sidebar";
import { cn } from "@/lib/utils";
import useUserStore from "@/store/useUserStore";
import { canAccessAny, getRoutePermissions } from "@/config/permissions";

type NavChild = { name: string; href: string };
type NavItem = {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavChild[];
};

// Navigation với permissions
const navigation: NavItem[] = [
  {
    name: "Tổng quan",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Cấu hình chung",
    href: "/admin/base-config",
    icon: Settings,
  },
  {
    name: "Cấu hình danh mục",
    href: "/admin/header-config",
    icon: Layers,
  },
  {
    name: "Cấu hình trang",
    href: "/admin/page-config",
    icon: FileStack,
  },
  {
    name: "Quản lý bài viết",
    href: "/admin/news",
    icon: Newspaper,
  },
  {
    name: "Duyệt bài viết",
    href: "/admin/post-approval",
    icon: ClipboardCheck,
  },
  {
    name: "Quản lý hội viên",
    href: "/admin/members",
    icon: Handshake,
  },
  {
    name: "Quản lý đối tác",
    href: "/admin/partners",
    icon: Building2,
  },
  {
    name: "Quản lý tag tìm kiếm",
    href: "/admin/tags",
    icon: Tags,
  },
  {
    name: "Quản lý video",
    href: "/admin/videos",
    icon: Video,
  },
  {
    name: "Quản lý Email đăng ký",
    href: "/admin/contact-management/newsletter-emails",
    icon: Mail,
  },
  { name: "Quản lý ảnh", href: "/admin/media", icon: ImagePlus },
  {
    name: "Quản lý quảng cáo",
    href: "/admin/advertisements",
    icon: Megaphone,
  },
  //   {
  //     name: "Sơ đồ tổ chức",
  //     href: "/admin/so-do-to-chuc",
  //     icon: Network,
  //   },
];

// Admin system menu - hiển thị theo quyền ROLES/USERS
const adminSystemMenu: NavItem[] = [
  {
    name: "Quản lý vai trò",
    href: "/admin/roles",
    icon: Shield,
  },
  {
    name: "Quản lý người dùng",
    href: "/admin/users",
    icon: UserCog,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { close, isOpen } = useSidebarStore();
  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({});
  // Subscribe để re-render menu khi quyền thay đổi (ability được cập nhật cùng lúc với store)
  useUserStore((state) => state.appUser?.permissions);
  const userRoles = useUserStore((state) => state.appUser?.roles) || [];

  // Quyền hiển thị menu lấy từ ADMIN_ROUTE_PERMISSIONS (cùng nguồn với route guard)
  const hasPermission = (href: string | undefined) => {
    const required = href ? getRoutePermissions(href) : undefined;
    return !required || canAccessAny(required);
  };

  const isItemActive = React.useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname]
  );

  const isGroupActive = (children: NavChild[]) =>
    children.some((child) => isItemActive(child.href));

  const toggleGroup = (name: string) =>
    setExpandedGroups((previous) => ({ ...previous, [name]: !previous[name] }));

  const handleMobileNavigate = () => {
    if (window.innerWidth < 1024) close();
  };

  // Filter navigation items based on permissions
  const filteredNavigation = navigation.filter((item) => hasPermission(item.href));

  // Filter admin system menu based on permissions
  const filteredAdminMenu = adminSystemMenu.filter((item) => hasPermission(item.href));

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-dvh border-r border-[#063e8e]/10 bg-gradient-to-b from-[#f6f9ff] via-[#edf4ff] to-[#f8fbff] shadow-md transition-all duration-300",
        isOpen ? "w-72 translate-x-0 lg:w-72" : "-translate-x-full lg:w-24 lg:translate-x-0"
      )}
    >
      <div className="flex h-full flex-col">
        {/* Main Navigation */}
        <div className="px-4 pb-2 pt-5">
          {isOpen ? (
            <div className="flex items-center gap-2 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">
              <Sparkles className="h-3.5 w-3.5 text-[#063e8e]" />
              Điều hướng quản trị
            </div>
          ) : null}
        </div>

        <nav
          className={cn(
            "scrollbar flex-1 space-y-3 overflow-y-auto px-4 pb-5 pt-2",
            !isOpen && "px-3"
          )}
        >
          {filteredNavigation.map((item) => {
            if (item.children) {
              const active = isGroupActive(item.children);
              const expanded = expandedGroups[item.name] ?? false;

              return (
                <div
                  key={item.name}
                  className={cn(
                    "rounded-xl border border-transparent transition-all duration-200",
                    isOpen && expanded && "border-[#063e8e]/10 bg-white/70 p-2 shadow-sm"
                  )}
                >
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
                    <div className="mt-2 space-y-1.5 border-l border-[#d5e1f7] pl-4">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          onClick={handleMobileNavigate}
                          className={cn(
                            "group relative flex rounded-xl px-4 py-2.5 text-sm leading-6 transition-all",
                            isItemActive(child.href)
                              ? "bg-[#dbe8ff] font-semibold text-[#063e8e]"
                              : "text-gray-500 hover:bg-[#edf4ff]"
                          )}
                        >
                          <span className="block">{child.name}</span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            }

            const active = item.href ? isItemActive(item.href) : false;

            return (
              <Link
                key={item.name}
                href={item.href || "#"}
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
                {isOpen ? <span
                className="min-w-0 flex-1">{item.name}</span> : null}
              </Link>
            );
          })}

          {/* Admin System Menu - Chỉ system_admin thấy */}
          {filteredAdminMenu.length > 0 && (
            <>
              <div className="border-t border-[#063e8e]/10 pt-3" />
              {isOpen ? (
                <div className="flex items-center gap-2 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#063e8e]">
                  <Shield className="h-3.5 w-3.5" />
                  Quản trị hệ thống
                </div>
              ) : null}

              {filteredAdminMenu.map((item) => {
                const active = item.href ? isItemActive(item.href) : false;

                return (
                  <Link
                    key={item.name}
                    href={item.href || "#"}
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
                    {isOpen ? <span
                    className="min-w-0 flex-1">{item.name}</span> : null}
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* Footer */}
        {isOpen ? (
          <div className="px-4 pb-5 pt-3 text-center text-xs text-gray-500">© 2026 VCCI HCM</div>
        ) : null}
      </div>
    </aside>
  );
}
