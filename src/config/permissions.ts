import type { RawRuleOf } from "@casl/ability";
import { ability } from "@/config/casl/ability";
import type {
  Actions,
  AppAbility,
  Modules,
  Permission,
  PermissionCheck,
  PermissionKey,
} from "@/lib/types/permissions";

export type { Actions, Modules, Permission, PermissionCheck, PermissionKey } from "@/lib/types/permissions";

export const permKey = (module: string, action: string): PermissionKey => `${module}:${action}`;

/** Chuẩn hoá dữ liệu permissions từ BE/storage về [{module, action}] (UPPERCASE) */
export function normalizePermissions(input: unknown): Permission[] {
  if (!Array.isArray(input)) return [];

  const result: Permission[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { module, action } = item as { module?: unknown; action?: unknown };
    if (typeof module === "string" && module.trim() && typeof action === "string" && action.trim()) {
      result.push({ module: module.trim().toUpperCase(), action: action.trim().toUpperCase() });
    }
  }
  return result;
}

export function buildPermissionSet(permissions: Permission[] | undefined): Set<PermissionKey> {
  return new Set(normalizePermissions(permissions).map((p) => permKey(p.module, p.action)));
}

export function togglePermissionInSet(
  set: Set<PermissionKey>,
  module: string,
  action: string,
): Set<PermissionKey> {
  const next = new Set(set);
  const key = permKey(module, action);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

/** Set -> [{module, action}] để submit lên BE */
export function permissionSetToArray(set: Set<PermissionKey>): Permission[] {
  return [...set].map((key) => {
    const [module = "", action = ""] = key.split(":");
    return { module, action };
  });
}

export const updateCaslAbility = (user: { permissions?: unknown } | null) => {
  const rules: RawRuleOf<AppAbility>[] = normalizePermissions(user?.permissions).map((p) => ({
    action: p.action as Actions,
    subject: p.module as Modules,
  }));
  ability.update(rules);
};

export const canAccess = (check: PermissionCheck) => ability.can(check.action, check.module);

export const canAccessAny = (checks: PermissionCheck[]) => checks.some(canAccess);

const view = (module: Modules): PermissionCheck => ({ module, action: "VIEW" });

/**
 * Route admin -> quyền VIEW cần có (ít nhất một). Match theo prefix dài nhất.
 * Route không có trong map (login, change-password, no-permission, /admin) không cần quyền.
 */
export const ADMIN_ROUTE_PERMISSIONS: Record<string, PermissionCheck[]> = {
  "/admin/dashboard": [view("DASHBOARD")],
  "/admin/base-config": [view("SITE_INFORMATION"), view("LOGOS"), view("BANNERS")],
  "/admin/header-config": [view("HEADER_CONFIGS")],
  "/admin/page-config": [view("PAGE_CONFIGS")],
  "/admin/news": [view("POSTS")],
  "/admin/news-events": [view("POSTS")],
  "/admin/post-approval": [view("POST_APPROVALS")],
  "/admin/members": [view("MEMBERS")],
  "/admin/partners": [view("PARTNERS")],
  "/admin/countries": [view("COUNTRIES")],
  "/admin/tags": [view("TAGS")],
  "/admin/media": [view("FILES")],
  "/admin/advertisements": [view("ADVERTISEMENTS")],
  "/admin/so-do-to-chuc": [view("ORG_CHART")],
  "/admin/contact-management/newsletter-emails": [view("NEWSLETTER")],
  "/admin/contact-management/contact-requests": [view("CONTACT")],
  "/admin/contact-management/membership-applications": [view("CONTACT")],
  "/admin/contact-management": [view("NEWSLETTER"), view("CONTACT")],
  "/admin/roles": [view("ROLES")],
  "/admin/users": [view("USERS")],
};

const ROUTES_BY_LENGTH = Object.keys(ADMIN_ROUTE_PERMISSIONS).sort((a, b) => b.length - a.length);

export function getRoutePermissions(pathname: string): PermissionCheck[] | undefined {
  const route = ROUTES_BY_LENGTH.find((path) => pathname === path || pathname.startsWith(`${path}/`));
  return route ? ADMIN_ROUTE_PERMISSIONS[route] : undefined;
}

/** Thứ tự ưu tiên trang đích khi vào /admin */
export const ADMIN_LANDING_ROUTES = [
  "/admin/dashboard",
  "/admin/news",
  "/admin/post-approval",
  "/admin/members",
  "/admin/partners",
  "/admin/countries",
  "/admin/base-config",
  "/admin/header-config",
  "/admin/page-config",
  "/admin/tags",
  "/admin/media",
  "/admin/advertisements",
  "/admin/contact-management/newsletter-emails",
  "/admin/contact-management/contact-requests",
  "/admin/users",
  "/admin/roles",
];

export function getFirstAllowedAdminRoute(): string | undefined {
  return ADMIN_LANDING_ROUTES.find((path) => canAccessAny(ADMIN_ROUTE_PERMISSIONS[path] ?? []));
}
