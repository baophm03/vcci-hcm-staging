"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, LoaderCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import {
  useGetApiV10AuthMe,
  usePostApiV10AuthLogin,
} from "@/api/vcci-news/endpoints/authentication";
import { AdminNotice } from "@/components/admin/admin-notice";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAuthStore from "@/store/useAuthStore";
import { normalizeAdminUserAvatar } from "@/lib/utils/admin-user";
import { normalizePermissions } from "@/config/permissions";
import useUserStore, { type AuthenticatedAdminUser } from "@/store/useUserStore";
import { AuthShell, type AuthMode } from "./_components/auth-shell";
import { ForgotPasswordForm } from "./_components/forgot-password-form";

type ErrorResponse = {
  message?: string;
  error?: {
    message?: {
      vi?: string;
      en?: string;
    };
  };
};

const authFieldClassName =
  "h-11";
const authButtonClassName =
  "h-11 shadow-md";

function getAuthErrorMessage(error: unknown, fallback: string) {
  const apiError = error as {
    response?: {
      data?: ErrorResponse;
    };
    message?: string;
  };

  return (
    apiError.response?.data?.error?.message?.vi ??
    apiError.response?.data?.message ??
    apiError.message ??
    fallback
  );
}

function normalizeUser(
  user: any,
  mustChangePassword: boolean,
): AuthenticatedAdminUser | null {
  if (!user?.id) return null;

  return {
    id: String(user.id),
    email: String(user.email ?? ""),
    username: String(user.username ?? user.email ?? ""),
    first_name: user.first_name ?? null,
    last_name: user.last_name ?? null,
    avatar: normalizeAdminUserAvatar(user.avatar),
    roles: Array.isArray(user.roles)
      ? user.roles.filter((v: unknown): v is string => typeof v === "string")
      : [],
    permissions: normalizePermissions(user.permissions),
    status: user.status ?? null,
    last_login_at: user.last_login_at ?? null,
    must_change_password: mustChangePassword,
  };
}

function InlineMessage({ type, message }: {
  type: "error" | "success";
  message: string;
}) {
  return (
    <AdminNotice
      tone={type === "error" ? "danger" : "success"}
      icon={type === "success" ? <CheckCircle2 /> : undefined}
    >
      {message}
    </AdminNotice>
  );
}

function AdminLoginPageContent() {
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const rememberState = useAuthStore((state) => state.appUserRemember);
  const setAuthSession = useAuthStore((state) => state.setAuthSession);
  const setAppUser = useUserStore((state) => state.setAppUser);
  const setAppUserRemember = useAuthStore((state) => state.setAppUserRemember);

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const { refetch: getProfile } = useGetApiV10AuthMe({
    query: { enabled: false },
  });

  useEffect(() => {
    if (!rememberState?.remember) return;

    setEmail(rememberState.username);
    setPassword(rememberState.password);
    setRemember(true);
  }, [rememberState]);

  const { mutate: login, isPending: loginLoading } = usePostApiV10AuthLogin({
    mutation: {
      onSuccess: async (res: any) => {
        const loginData = res?.responseData ?? res?.data?.responseData ?? res?.data;

        if (!loginData?.access_token || !loginData?.refresh_token) {
          setLoginError("Thiếu dữ liệu phiên đăng nhập từ API.");
          return;
        }
        setAuthSession({
          accessToken: loginData.access_token,
          refreshToken: loginData.refresh_token,
          persistSession: remember,
        });

        setAppUserRemember(
          remember ? email.trim() : "",
          remember ? password : "",
          remember,
        );

        const mustChangePassword = loginData.must_change_password === true;

        try {
          const profile = await getProfile();
          const profileData =
            (profile.data as any)?.responseData ??
            (profile.data as any)?.data?.responseData;

          const normalizedUser = normalizeUser(profileData, mustChangePassword);

          if (normalizedUser) setAppUser(normalizedUser);

          else if (loginData.user) {
            const fallbackUser = normalizeUser(loginData.user, mustChangePassword);
            if (fallbackUser) setAppUser(fallbackUser);
          }

          if (mustChangePassword) {
            toast.success("Đăng nhập thành công. Vui lòng đổi mật khẩu để tiếp tục.");
          } else {
            toast.success("Đăng nhập quản trị thành công");
          }
        } catch {
          const stillLoggedIn = useAuthStore.getState().appIsLoggedIn;
          let fallbackUser: AuthenticatedAdminUser | null = null;

          if (stillLoggedIn && loginData.user) {
            fallbackUser = normalizeUser(loginData.user, mustChangePassword);
            if (fallbackUser) setAppUser(fallbackUser);
          }

          if (!fallbackUser) {
            useAuthStore.getState().resetStore();
            useUserStore.getState().clearUser();
            setLoginError(
              "Không tải được thông tin tài khoản. Vui lòng thử đăng nhập lại.",
            );
            return;
          }
        }
      },
      onError: (err: any) => {
        setLoginError(
          getAuthErrorMessage(err, "Đăng nhập thất bại. Vui lòng thử lại."),
        );
      },
    },
  });

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    // Do not let a stale profile from a previous session trigger the login
    // layout redirect before the new profile request has completed.
    useUserStore.getState().clearUser();
    login({
      data: {
        email: email.trim(),
        password,
      },
    });
  };

  const switchToLogin = (nextEmail?: string) => {
    setMode("login");
    setLoginError(null);
    setPassword("");
    if (typeof nextEmail === "string" && nextEmail.trim()) {
      setEmail(nextEmail.trim());
    }
  };

  const switchToForgot = () => {
    setMode("forgot");
    setLoginError(null);
  };

  const handlePasswordResetSuccess = () => {
    setAppUserRemember("", "", false);
    setRemember(false);
    setPassword("");
  };

  if (!hasHydrated) {
    return (
      <AuthShell mode="login">
        <AdminNotice tone="info">Đang tải...</AdminNotice>
      </AuthShell>
    );
  }

  return (
    <AuthShell mode={mode}>
      {mode === "login" ? (
        <form className="space-y-5" onSubmit={handleLogin}>
          {loginError ? (
            <InlineMessage type="error" message={loginError} />
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="admin-email">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" />
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@vcci.com"
                className={`${authFieldClassName} pl-10`}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">
              Mật khẩu
            </Label>
            <div className="relative">
              <Input
                id="admin-password"
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Nhập mật khẩu"
                className={`${authFieldClassName} pr-11`}
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setPasswordVisible((current) => !current)}
                className="absolute right-1 top-1 h-9 w-9 text-gray-700 hover:bg-[#edf4ff] hover:text-[#063e8e]"
                title={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {passwordVisible ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="remember-account"
              className="flex cursor-pointer items-center gap-3 text-sm text-gray-700"
            >
              <Checkbox
                id="remember-account"
                checked={remember}
                onCheckedChange={(checked) => setRemember(checked === true)}
              />
              Ghi nhớ tài khoản
            </label>

            <Button
              type="button"
              variant="ghost"
              onClick={switchToForgot}
              className="h-auto px-0 py-0 font-semibold text-[#063e8e] hover:bg-transparent hover:text-[#052f6c]"
            >
              Quên mật khẩu?
            </Button>
          </div>

          <Button
            type="submit"
            className={authButtonClassName}
            disabled={loginLoading}
          >
            {loginLoading ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </Button>
        </form>
      ) : null}

      {mode === "forgot" ? (
        <ForgotPasswordForm
          initialEmail={email}
          onBackToLogin={switchToLogin}
          onPasswordResetSuccess={handlePasswordResetSuccess}
        />
      ) : null}
    </AuthShell>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f9ff] text-sm text-gray-700">
          Đang tải...
        </div>
      }
    >
      <AdminLoginPageContent />
    </Suspense>
  );
}
