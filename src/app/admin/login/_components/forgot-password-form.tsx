"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  usePostApiV10AuthForgotPasswordReset,
  usePostApiV10AuthForgotPasswordSendOtp,
  usePostApiV10AuthForgotPasswordVerifyOtp,
} from "@/api/vcci-news/endpoints/authentication";
import { AdminNotice } from "@/components/admin/admin-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ForgotStep = "email" | "otp" | "reset" | "success";

type ForgotPasswordFormProps = {
  initialEmail?: string;
  onBackToLogin: (email?: string) => void;
  onPasswordResetSuccess?: () => void;
};

type LocalizedMessage = string | { vi?: string; en?: string };

type AuthApiError = {
  message?: string;
  response?: {
    data?: {
      message?: LocalizedMessage;
      error?: {
        message?: LocalizedMessage;
      };
    };
  };
};

const inputClassName =
  "h-11";

const primaryButtonClassName =
  "h-11 shadow-md";

function readLocalizedMessage(message?: LocalizedMessage) {
  if (typeof message === "string" && message.trim()) return message;
  if (message && typeof message === "object" && message.vi) return message.vi;
  return undefined;
}

function getAuthErrorMessage(error: unknown, fallback: string) {
  const apiError = error as AuthApiError;
  return (
    readLocalizedMessage(apiError.response?.data?.error?.message) ??
    readLocalizedMessage(apiError.response?.data?.message) ??
    apiError.message ??
    fallback
  );
}

function extractResponseData<T>(response: unknown): T | null {
  if (!response || typeof response !== "object") return null;

  const root = response as Record<string, unknown>;
  if (root.responseData && typeof root.responseData === "object") {
    return root.responseData as T;
  }

  if (root.data && typeof root.data === "object") {
    const data = root.data as Record<string, unknown>;
    if (data.responseData && typeof data.responseData === "object") {
      return data.responseData as T;
    }
    return data as T;
  }

  return null;
}

function Notice({ type, message }: { type: "error" | "success" | "info"; message: string }) {
  return (
    <AdminNotice
      tone={type === "error" ? "danger" : type === "success" ? "success" : "info"}
      icon={
        type === "error" ? (
          <AlertCircle />
        ) : type === "success" ? (
          <CheckCircle2 />
        ) : (
          <ShieldCheck />
        )
      }
    >
      {message}
    </AdminNotice>
  );
}

function StepIndicator({ step }: { step: ForgotStep }) {
  const currentStep = step === "email" ? 1 : step === "otp" ? 2 : 3;
  const steps = ["Email", "OTP", "Mật khẩu mới"];

  return (
    <div className="grid grid-cols-3 gap-2">
      {steps.map((label, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = stepNumber < currentStep || step === "success";

        return (
          <div
            key={label}
            className={`rounded-xl border px-2 py-2 text-center text-[11px] font-semibold ${
              isActive
                ? "border-[#063e8e] bg-[#063e8e] text-white"
                : isCompleted
                  ? "border-[#063e8e]/15 bg-[#edf4ff] text-[#063e8e]"
                  : "border-[#063e8e]/15 bg-white text-gray-400"
            }`}
          >
            {stepNumber}. {label}
          </div>
        );
      })}
    </div>
  );
}

export function ForgotPasswordForm({
  initialEmail = "",
  onBackToLogin,
  onPasswordResetSuccess,
}: ForgotPasswordFormProps) {
  const [step, setStep] = useState<ForgotStep>("email");
  const [email, setEmail] = useState(initialEmail.trim());
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const sendOtpMutation = usePostApiV10AuthForgotPasswordSendOtp();
  const verifyOtpMutation = usePostApiV10AuthForgotPasswordVerifyOtp();
  const resetPasswordMutation = usePostApiV10AuthForgotPasswordReset();

  const isSendingOtp = sendOtpMutation.isPending;
  const isVerifyingOtp = verifyOtpMutation.isPending;
  const isResettingPassword = resetPasswordMutation.isPending;

  const requestOtp = async (isResend = false) => {
    const targetEmail = email.trim();
    setErrorMessage(null);

    if (!targetEmail) {
      setErrorMessage("Vui lòng nhập email tài khoản.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setErrorMessage("Email không hợp lệ.");
      return;
    }

    setEmail(targetEmail);

    try {
      await sendOtpMutation.mutateAsync({ data: { email: targetEmail } });
      setStep("otp");
      setOtp("");
      setResetToken("");
      setNoticeMessage(
        `Nếu email ${targetEmail} tồn tại trên hệ thống, chúng tôi đã gửi mã OTP gồm 6 chữ số. Mã có hiệu lực trong 10 phút.`,
      );
      toast.success(isResend ? "Đã gửi lại mã OTP" : "Đã gửi mã OTP");
    } catch (error) {
      setErrorMessage(
        getAuthErrorMessage(error, "Không thể gửi mã OTP. Vui lòng thử lại."),
      );
    }
  };

  const handleSendOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await requestOtp();
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMessage("Vui lòng nhập mã OTP gồm 6 chữ số.");
      return;
    }

    try {
      const response = await verifyOtpMutation.mutateAsync({
        data: { email: email.trim(), otp: cleanOtp },
      });
      const data = extractResponseData<{ reset_token?: string }>(response);
      const token = data?.reset_token;

      if (!token) {
        setErrorMessage("Không nhận được mã xác thực đặt lại mật khẩu. Vui lòng thử lại.");
        return;
      }

      setResetToken(token);
      setStep("reset");
      setNoticeMessage("Xác thực OTP thành công. Vui lòng nhập mật khẩu mới cho tài khoản.");
    } catch (error) {
      setErrorMessage(
        getAuthErrorMessage(error, "Mã OTP không đúng hoặc đã hết hạn."),
      );
    }
  };

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!resetToken) {
      setErrorMessage("Phiên xác thực OTP không hợp lệ. Vui lòng gửi lại mã OTP.");
      setStep("otp");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Xác nhận mật khẩu không khớp.");
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        data: { reset_token: resetToken, new_password: newPassword },
      });

      setStep("success");
      setNoticeMessage("Mật khẩu của bạn đã được đặt lại thành công.");
      setOtp("");
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
      onPasswordResetSuccess?.();
      toast.success("Đặt lại mật khẩu thành công");
    } catch (error) {
      setErrorMessage(
        getAuthErrorMessage(error, "Không thể đặt lại mật khẩu. Vui lòng thử lại."),
      );
    }
  };

  const handleChangeEmail = () => {
    setStep("email");
    setOtp("");
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage(null);
    setNoticeMessage(null);
  };

  if (step === "success") {
    return (
      <div className="space-y-5">
        <StepIndicator step={step} />

        <div className="rounded-xl border border-emerald-200 bg-[#edf7ee] px-5 py-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edf7ee] text-[#16803d]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[#16803d]">
            Đặt lại mật khẩu thành công
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#16803d]">
            Tài khoản <b>{email}</b> đã được cập nhật mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.
          </p>
        </div>

        <Button
          type="button"
          className={primaryButtonClassName}
          onClick={() => onBackToLogin(email)}
        >
          Đăng nhập ngay
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <StepIndicator step={step} />

      {errorMessage ? <Notice type="error" message={errorMessage} /> : null}
      {noticeMessage ? <Notice type="info" message={noticeMessage} /> : null}

      {step === "email" ? (
        <form className="space-y-5" onSubmit={handleSendOtp}>
          <div className="space-y-2">
            <Label htmlFor="forgot-email">
              Email tài khoản
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" />
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@vcci.com"
                className={`${inputClassName} pl-10`}
                required
                autoFocus
              />
            </div>
            <p className="text-xs leading-5 text-gray-500">
              Nhập email quản trị đã đăng ký. Hệ thống sẽ gửi mã OTP gồm 6 chữ số tới email này.
            </p>
          </div>

          <Button type="submit" className={primaryButtonClassName} disabled={isSendingOtp}>
            {isSendingOtp ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Đang gửi mã OTP...
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Gửi mã OTP
              </>
            )}
          </Button>
        </form>
      ) : null}

      {step === "otp" ? (
        <form className="space-y-5" onSubmit={handleVerifyOtp}>
          <div className="rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] px-4 py-3 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#063e8e]" />
              <span>
                Mã OTP đã được gửi tới <b
                className="break-all text-[#163b73]">{email}</b>
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="forgot-otp">
              Mã OTP
            </Label>
            <Input
              id="forgot-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="h-12 text-center text-xl font-bold tracking-[0.45em]"
              aria-label="Mã OTP 6 chữ số"
              autoFocus
            />
          </div>

          <Button type="submit" className={primaryButtonClassName} disabled={isVerifyingOtp}>
            {isVerifyingOtp ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Đang xác thực OTP...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Xác thực OTP
              </>
            )}
          </Button>

          <div className="flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => void requestOtp(true)}
              disabled={isSendingOtp}
              className="h-auto px-0 py-0 text-sm font-semibold text-[#063e8e] hover:bg-transparent hover:text-[#052f6c]"
            >
              <RefreshCw className={`h-4 w-4 ${isSendingOtp ? "animate-spin" : ""}`} />
              Gửi lại mã OTP
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleChangeEmail}
              className="h-auto px-0 py-0 text-sm font-medium text-gray-500 hover:bg-transparent hover:text-[#063e8e]"
            >
              Đổi email
            </Button>
          </div>
        </form>
      ) : null}

      {step === "reset" ? (
        <form className="space-y-5" onSubmit={handleResetPassword}>
          <div className="space-y-2">
            <Label htmlFor="forgot-new-password">
              Mật khẩu mới
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" />
              <Input
                id="forgot-new-password"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Ít nhất 6 ký tự"
                className={`${inputClassName} pl-10 pr-11`}
                required
                autoFocus
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowNewPassword((current) => !current)}
                className="absolute right-1 top-1 h-9 w-9 text-gray-700 hover:bg-[#edf4ff] hover:text-[#063e8e]"
                title={showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="forgot-confirm-password">
              Xác nhận mật khẩu mới
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-500" />
              <Input
                id="forgot-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className={`${inputClassName} pl-10 pr-11`}
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowConfirmPassword((current) => !current)}
                className="absolute right-1 top-1 h-9 w-9 text-gray-700 hover:bg-[#edf4ff] hover:text-[#063e8e]"
                title={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <Button
            type="submit"
            className={primaryButtonClassName}
            disabled={isResettingPassword}
          >
            {isResettingPassword ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Đang đặt lại mật khẩu...
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4" />
                Đặt lại mật khẩu
              </>
            )}
          </Button>
        </form>
      ) : null}

      <Button
        type="button"
        variant="ghost"
        onClick={() => onBackToLogin(email)}
        className="w-full text-gray-700 hover:bg-[#edf4ff] hover:text-[#063e8e]"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại đăng nhập
      </Button>
    </div>
  );
}
