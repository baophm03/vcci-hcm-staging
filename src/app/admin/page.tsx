"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/useAuthStore";
import useUserStore from "@/store/useUserStore";
import { getFirstAllowedAdminRoute } from "@/config/permissions";
import { Loader2, ShieldX, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  const router = useRouter();
  const appUser = useUserStore((state) => state.appUser);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const isLoggedIn = useAuthStore((state) => state.appIsLoggedIn);

  // Trang admin đầu tiên user có quyền VIEW (thứ tự trong ADMIN_LANDING_ROUTES)
  const firstAllowed = appUser ? getFirstAllowedAdminRoute() : undefined;

  useEffect(() => {
    if (!hasHydrated || !isLoggedIn) return;
    if (appUser?.must_change_password) return; // AuthGuard sẽ xử lý

    if (firstAllowed) {
      router.replace(firstAllowed);
    }
    // Nếu không có quyền gì → stay on /admin, render no-access message
  }, [hasHydrated, isLoggedIn, appUser, firstAllowed, router]);

  // Loading
  if (!hasHydrated || !isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fbff]">
        <Loader2 className="h-8 w-8 animate-spin text-[#063e8e]" />
      </div>
    );
  }

  // Nếu phải đổi mật khẩu → AuthGuard sẽ redirect, tạm render loading
  if (appUser?.must_change_password) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fbff]">
        <Loader2 className="h-8 w-8 animate-spin text-[#063e8e]" />
      </div>
    );
  }

  // Nếu có quyền → loading (đang redirect)
  if (firstAllowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fbff]">
        <Loader2 className="h-8 w-8 animate-spin text-[#063e8e]" />
      </div>
    );
  }

  // Không có quyền gì → hiển thị thông báo
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#f6f9ff] via-[#edf4ff] to-[#f8fbff] px-4">
      <div className="w-full max-w-2xl rounded-2xl border border-[#063e8e]/15 bg-white p-8 text-center shadow-lg md:p-12">
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff4e5]">
          <ShieldX className="h-10 w-10 text-[#c7760d]" />
        </div>

        {/* Title */}
        <h1 className="text-xl font-semibold text-[#163b73] md:text-2xl">
          Tài khoản chưa được cấp quyền
        </h1>

        {/* Message */}
        <p className="mx-auto mt-4 max-w-md text-sm text-gray-500 md:text-base">
          Tài khoản của bạn hiện tại chưa có quyền quản trị chức năng nào.
          Vui lòng liên hệ ban quản trị website hoặc bên kỹ thuật để được hỗ trợ.
        </p>

        {/* User info */}
        <div className="mt-6 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] px-6 py-4 text-left">
          <div className="grid grid-cols-1 gap-2 text-sm md:grid-cols-2">
            <div>
              <span className="text-gray-500">Email:</span>{" "}
              <span className="font-medium text-[#163b73]">{appUser?.email}</span>
            </div>
            <div>
              <span className="text-gray-500">Vai trò:</span>{" "}
              <span className="font-medium text-[#163b73]">
                {appUser?.roles?.length ? appUser.roles.join(", ") : "Chưa có"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
