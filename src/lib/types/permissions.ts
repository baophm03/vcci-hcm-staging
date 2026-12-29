import type { MongoAbility } from "@casl/ability";

/**
 * Phải khớp với registry BE: vietprodev-cms-backend/src/constants/permissions.ts
 * (GET /api/v1.0/permission trả về danh sách đầy đủ kèm nhãn).
 */
export const PERMISSION_ACTIONS = ["VIEW", "CREATE", "READ", "UPDATE", "DELETE", "APPROVE"] as const;
export type Actions = (typeof PERMISSION_ACTIONS)[number];

export const PERMISSION_MODULES = [
  "DASHBOARD",
  "SITE_INFORMATION",
  "LOGOS",
  "BANNERS",
  "EVENT_ADDRESSES",
  "ORG_CHART",
  "CONTACT",
  "HEADER_CONFIGS",
  "PAGE_CONFIGS",
  "POSTS",
  "POST_APPROVALS",
  "MEMBERS",
  "PARTNERS",
  "COUNTRIES",
  "BUSINESSES",
  "TAGS",
  "VIDEOS",
  "NEWSLETTER",
  "FILES",
  "ADVERTISEMENTS",
  "ROLES",
  "USERS",
] as const;
export type Modules = (typeof PERMISSION_MODULES)[number];

export type AppAbility = MongoAbility<[Actions, Modules]>;

/** Format trao đổi với BE */
export interface Permission {
  module: string;
  action: string;
}

/** Một yêu cầu quyền ở FE (type-safe) */
export interface PermissionCheck {
  module: Modules;
  action: Actions;
}

/** Key nội bộ "MODULE:ACTION" để so sánh trong Set */
export type PermissionKey = string;
