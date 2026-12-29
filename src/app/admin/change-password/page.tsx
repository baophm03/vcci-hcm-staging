"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Eye, EyeOff, KeyRound, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { AdminNotice } from "@/components/admin/admin-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePutApiV10UserChangePassword } from "@/api/vcci-news/endpoints/user";
import { usePostApiV10AuthLogout } from "@/api/vcci-news/endpoints/authentication";
import useAuthStore from "@/store/useAuthStore";
import useUserStore from "@/store/useUserStore";

export default function ChangePasswordPage() {
  const router = useRouter();
  const appUser = useUserStore((state) => state.appUser);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const changePasswordMutation = usePutApiV10UserChangePassword();
  const { mutateAsync: logoutAsync } = usePostApiV10AuthLogout({
    mutation: {
      onError: (error) => {
        console.error('Logout error:', error);
      },
    },
  });

  const validate = (): string | null => {
    if (!oldPassword.trim()) return "Vui lòng nhập mật khẩu cũ";
    if (newPassword.length < 6) return "Mật khẩu mới phải có ít nhất 6 ký tự";
    if (newPassword === oldPassword) return "Mật khẩu mới phải khác mật khẩu cũ";
    if (newPassword !== confirmPassword) return "Xác nhận mật khẩu không khớp";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        data: {
          oldPassword,
          newPassword,
        },
      });
      setDone(true);
      toast.success("Đổi mật khẩu thành công!");

      // Update store để bỏ must_change_password
      useUserStore.getState().setAppUser({
        ...appUser,
        must_change_password: false,
      } as typeof appUser);

      // Sau 2s, logout để user đăng nhập lại bằng mật khẩu mới
      setTimeout(async () => {
        try {
          await logoutAsync();
        } catch {
          // Ignore logout API failure and continue clearing local auth state.
        } finally {
          useAuthStore.getState().resetStore();
          useUserStore.getState().clearUser();
          router.push('/admin/login');
        }
      }, 2000);
    } catch (err: unknown) {
      const e = err as { message?: string };
      toast.error(e?.message || "Đổi mật khẩu thất bại");
    }
  };

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#063e8e]/5 to-[#f8fbff] p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#063e8e]/15 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#edf7ee]">
            <CheckCircle2 className="h-8 w-8 text-[#16803d]" />
          </div>
          <h1 className="text-xl font-semibold text-[#163b73]">Đổi mật khẩu thành công</h1>
          <p className="mt-2 text-sm text-gray-500">
            Mật khẩu của bạn đã được cập nhật. Bạn sẽ được chuyển về trang đăng nhập
            để đăng nhập lại bằng mật khẩu mới.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Đang chuyển hướng...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#063e8e]/5 to-[#f8fbff] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#063e8e]/15 bg-white p-8 shadow-lg">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#fff4e5]">
            <KeyRound className="h-8 w-8 text-[#c7760d]" />
          </div>
          <h1 className="text-xl font-semibold text-[#163b73]">Đổi mật khẩu</h1>
          <p className="mt-2 text-sm text-gray-500">
            Đây là lần đầu bạn đăng nhập. Vui lòng đổi mật khẩu để tiếp tục.
          </p>
        </div>

        {/* Warning */}
        <AdminNotice tone="warning" icon={<AlertCircle />} className="mb-6">
          Mật khẩu mặc định không được phép sử dụng. Bạn cần tạo mật khẩu mới
          để bảo vệ tài khoản.
        </AdminNotice>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Mật khẩu hiện tại *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type={showOld ? "text" : "password"}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                className="h-11 pl-10 pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowOld(!showOld)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
              >
                {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Mật khẩu mới *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ít nhất 6 ký tự"
                className="h-11 pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Xác nhận mật khẩu mới *</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="h-11 pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-500"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-red-600">Mật khẩu xác nhận không khớp</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={
              !oldPassword ||
              !newPassword ||
              !confirmPassword ||
              newPassword !== confirmPassword ||
              changePasswordMutation.isPending
            }
            className="h-11 w-full"
          >
            {changePasswordMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Đổi mật khẩu
          </Button>
        </form>
      </div>
    </div>
  );
}
