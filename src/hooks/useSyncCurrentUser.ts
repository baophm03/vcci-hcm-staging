"use client";

import { useEffect } from "react";
import { useGetApiV10AuthMe } from "@/api/vcci-news/endpoints/authentication";
import { normalizePermissions } from "@/config/permissions";
import { normalizeAdminUserAvatar } from "@/lib/utils/admin-user";
import useUserStore from "@/store/useUserStore";

const REFRESH_EVENT = "admin:refresh-current-user";

/** Yêu cầu làm mới roles/permissions của user hiện tại (vd: sau khi sửa quyền của role) */
export const requestCurrentUserRefresh = () => window.dispatchEvent(new Event(REFRESH_EVENT));

/**
 * Đồng bộ roles/permissions từ GET /auth/me khi vào admin và mỗi khi tab được focus lại.
 * BE resolve quyền từ DB mỗi request, nên FE chỉ cần refresh để UI khớp ngay khi admin đổi quyền.
 */
export function useSyncCurrentUser() {
  const { refetch } = useGetApiV10AuthMe({ query: { enabled: false } });

  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await refetch();
        const me = (res.data as { responseData?: Record<string, unknown> } | undefined)?.responseData;
        const prev = useUserStore.getState().appUser;
        if (!me?.id || !prev) return;

        useUserStore.getState().setAppUser({
          ...prev,
          email: String(me.email ?? prev.email),
          username: String(me.username ?? prev.username),
          first_name: (me.first_name as string | null) ?? null,
          last_name: (me.last_name as string | null) ?? null,
          avatar: me.avatar === undefined ? prev.avatar : normalizeAdminUserAvatar(me.avatar),
          status: (me.status as string | null) ?? prev.status,
          roles: Array.isArray(me.roles) ? (me.roles as string[]) : [],
          permissions: normalizePermissions(me.permissions),
        });
      } catch {
        // Giữ quyền hiện tại nếu /me lỗi (401 đã được custom-client xử lý)
      }
    };

    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onRefresh = () => void refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(REFRESH_EVENT, onRefresh);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(REFRESH_EVENT, onRefresh);
    };
  }, [refetch]);
}
