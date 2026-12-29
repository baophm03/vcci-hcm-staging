"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { usePutApiV10UserChangePassword } from "@/api/vcci-news/endpoints/user";
import { AdminNotice } from "@/components/admin/admin-notice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useUserStore from "@/store/useUserStore";

type ChangePasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type ApiError = {
  message?: string;
  response?: {
    data?: {
      message?: string | { vi?: string; en?: string };
      error?: {
        message?: string | { vi?: string; en?: string };
      };
    };
  };
};

const inputClassName = "h-11 pl-10 pr-11";

function getApiErrorMessage(error: unknown, fallback: string) {
  const apiError = error as ApiError;
  const errorMessage = apiError.response?.data?.error?.message;

  if (typeof errorMessage === "string" && errorMessage.trim()) return errorMessage;
  if (errorMessage && typeof errorMessage === "object" && errorMessage.vi) return errorMessage.vi;

  const message = apiError.response?.data?.message;
  if (typeof message === "string" && message.trim()) return message;
  if (message && typeof message === "object" && message.vi) return message.vi;

  return apiError.message || fallback;
}

export function ChangePasswordDialog({ open, onOpenChange }: ChangePasswordDialogProps) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const changePasswordMutation = usePutApiV10UserChangePassword();
  const isPending = changePasswordMutation.isPending;

  const resetForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setErrorMessage(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) resetForm();
    onOpenChange(nextOpen);
  };

  const validate = () => {
    if (!oldPassword.trim()) return "Vui lòng nhập mật khẩu hiện tại";
    if (newPassword.length < 6) return "Mật khẩu mới phải có ít nhất 6 ký tự";
    if (newPassword === oldPassword) return "Mật khẩu mới phải khác mật khẩu hiện tại";
    if (newPassword !== confirmPassword) return "Xác nhận mật khẩu không khớp";
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);

    try {
      await changePasswordMutation.mutateAsync({
        data: {
          oldPassword,
          newPassword,
        },
      });

      const currentUser = useUserStore.getState().appUser;
      if (currentUser) {
        useUserStore.getState().setAppUser({
          ...currentUser,
          must_change_password: false,
        });
      }

      toast.success("Đổi mật khẩu thành công");
      resetForm();
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, "Đổi mật khẩu thất bại. Vui lòng thử lại."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[460px]">
        <DialogHeader className="gap-3 pr-6 text-left">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff] text-[#063e8e]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <DialogTitle>Đổi mật khẩu</DialogTitle>
              <DialogDescription>
                Nhập mật khẩu hiện tại và tạo mật khẩu mới để bảo vệ tài khoản của bạn.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {errorMessage ? (
            <AdminNotice tone="danger" icon={<AlertCircle />}>
              {errorMessage}
            </AdminNotice>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="admin-current-password">
              Mật khẩu hiện tại
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                id="admin-current-password"
                type={showOldPassword ? "text" : "password"}
                autoComplete="current-password"
                value={oldPassword}
                onChange={(event) => setOldPassword(event.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={() => setShowOldPassword((current) => !current)}
                aria-label={showOldPassword ? "Ẩn mật khẩu hiện tại" : "Hiện mật khẩu hiện tại"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#063e8e]"
              >
                {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-new-password">
              Mật khẩu mới
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                id="admin-new-password"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Ít nhất 6 ký tự"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((current) => !current)}
                aria-label={showNewPassword ? "Ẩn mật khẩu mới" : "Hiện mật khẩu mới"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#063e8e]"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-confirm-password">
              Xác nhận mật khẩu mới
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                id="admin-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                aria-label={showConfirmPassword ? "Ẩn xác nhận mật khẩu" : "Hiện xác nhận mật khẩu"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#063e8e]"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2 sm:gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Hủy
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isPending || !oldPassword || !newPassword || !confirmPassword}
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isPending ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
