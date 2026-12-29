export interface AdminUserAvatar {
  id?: string | null;
  path?: string | null;
  original?: string | null;
  mime?: string | null;
}

export function normalizeAdminUserAvatar(value: unknown): AdminUserAvatar | null {
  if (!value || typeof value !== "object") return null;

  const avatar = value as Record<string, unknown>;
  return {
    id: typeof avatar.id === "string" ? avatar.id : null,
    path: typeof avatar.path === "string" ? avatar.path : null,
    original: typeof avatar.original === "string" ? avatar.original : null,
    mime: typeof avatar.mime === "string" ? avatar.mime : null,
  };
}
