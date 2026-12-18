"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import {
  useForgotPassword,
  useResendForgotPasswordOtp,
  useResetPassword,
} from "@/hooks";
import { getErrorMessage } from "@/lib/utils";
import { forgotPasswordSchema, resetPasswordSchema } from "@/validation";

export default function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState(() =>
    Array.from({ length: 6 }, () => ""),
  );
  const otp = otpDigits.join("");
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [remaining, setRemaining] = useState(0);

  const { mutate: sendOtp, isPending: sendPending } = useForgotPassword();
  const { mutate: resendOtp, isPending: resendPending } =
    useResendForgotPasswordOtp();
  const { mutate: resetPassword, isPending: resetPending } = useResetPassword();

  useEffect(() => {
    if (step !== "reset") return;

    const frameId = window.requestAnimationFrame(() => {
      otpInputRefs.current[0]?.focus();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [step]);

  const updateOtpAt = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6 - index);

    if (!digits) {
      setOtpDigits((current) =>
        current.map((digit, slot) => (slot >= index ? "" : digit)),
      );
      setError("");
      return;
    }

    setOtpDigits((current) => {
      const next = [...current];
      for (let offset = 0; offset < digits.length; offset++) {
        next[index + offset] = digits[offset] ?? "";
      }
      return next;
    });
    setError("");
    const nextIndex = Math.min(index + digits.length, 5);
    window.requestAnimationFrame(() => {
      const nextInput = otpInputRefs.current[nextIndex];
      if (nextInput && !nextInput.disabled) {
        nextInput.focus();
      }
    });
  };

  const handleOtpKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      otpInputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5 && otpDigits[index]) {
      event.preventDefault();
      otpInputRefs.current[index + 1]?.focus();
    } else if (event.key === "Backspace" && !otpDigits[index] && index > 0) {
      event.preventDefault();
      setOtpDigits((current) =>
        current.map((digit, slot) => (slot >= index - 1 ? "" : digit)),
      );
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    updateOtpAt(index, event.clipboardData.getData("text"));
  };

  useEffect(() => {
    if (!expiresAt) return;

    const expiryTime = new Date(expiresAt).getTime();

    const updateRemaining = () => {
      const seconds = Math.max(0, Math.floor((expiryTime - Date.now()) / 1000));
      setRemaining(seconds);
    };

    updateRemaining();
    const timerId = setInterval(updateRemaining, 1000);

    return () => clearInterval(timerId);
  }, [expiresAt]);

  const formatRemainingTime = () => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleSendOtp = () => {
    const result = forgotPasswordSchema.safeParse({ email });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid email.");
      return;
    }

    setError("");

    sendOtp(result.data, {
      onSuccess: (response) => {
        setEmail(result.data.email);
        setStep("reset");
        setExpiresAt(response.data?.expiresAt ?? "");
        toast.add({
          title: "Code sent",
          description:
            "If an account exists for that email, a verification code was sent.",
          type: "success",
        });
      },
      onError: (err) => {
        toast.add({
          title: "Request failed",
          description: getErrorMessage(err),
          type: "error",
        });
      },
    });
  };

  const handleResend = () => {
    const result = forgotPasswordSchema.safeParse({ email });

    if (!result.success) {
      return;
    }

    resendOtp(result.data, {
      onSuccess: (response) => {
        setOtpDigits(Array.from({ length: 6 }, () => ""));
        setExpiresAt(response.data?.expiresAt ?? "");
        toast.add({
          title: "Code sent",
          description: "A new verification code has been sent.",
          type: "success",
        });
      },
      onError: (err) => {
        toast.add({
          title: "Could not resend code",
          description: getErrorMessage(err),
          type: "error",
        });
      },
    });
  };

  const handleResetPassword = () => {
    const result = resetPasswordSchema.safeParse({
      email,
      otp,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your input.");
      return;
    }

    setError("");

    resetPassword(
      {
        email: result.data.email,
        otp: result.data.otp,
        newPassword: result.data.newPassword,
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Password reset",
            description: "You can now log in with your new password.",
            type: "success",
          });
          router.push("/login");
        },
        onError: (err) => {
          toast.add({
            title: "Reset failed",
            description: getErrorMessage(err),
            type: "error",
          });
        },
      },
    );
  };

  /* ── Step 1: Email ── */
  if (step === "email") {
    return (
      <div className="flex flex-col gap-8 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7 dark:border-slate-800 dark:bg-slate-950">
        {/* Step dots */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-6 rounded-full bg-emerald-500" />
          <span className="h-2 w-2 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>

        <div className="flex flex-col items-center justify-center gap-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Forgot password?
          </h1>
          <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 text-center">
            Enter your email and we&apos;ll send you a verification code.
          </p>
        </div>

        <form
          id="forgot-password-form"
          className="flex flex-col gap-8"
          onSubmit={(event) => {
            event.preventDefault();
            handleSendOtp();
          }}
        >
          <div className="flex flex-col gap-1">
            <div className="relative group">
              <label
                htmlFor="email"
                className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder=" "
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                autoComplete="off"
                aria-invalid={Boolean(error)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
              />
            </div>
            {error && (
              <p className="text-red-500 text-sm mt-0.5 ml-1">{error}</p>
            )}
          </div>

          <Button
            type="submit"
            form="forgot-password-form"
            disabled={sendPending}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-full text-md tracking-wide transition-all duration-200 shadow-lg shadow-emerald-500/25 mt-1"
          >
            {sendPending ? (
              <>
                <Spinner />
                Sending code...
              </>
            ) : (
              "Send verification code"
            )}
          </Button>
        </form>

        <p className="text-center text-md text-slate-500 dark:text-slate-400">
          <Link
            href="/login"
            className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
          >
            ← Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  /* ── Step 2: Reset ── */
  const isOtpExpired = Boolean(expiresAt) && remaining <= 0;
  const isOtpComplete = otpDigits.every((digit) => digit.length === 1);

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7 dark:border-slate-800 dark:bg-slate-950">
      {/* Step dots */}
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-emerald-200" />
        <span className="h-2 w-6 rounded-full bg-emerald-500" />
      </div>

      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Reset password
        </h1>
        <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Enter the code sent to{" "}
          <span className="font-bold dark:text-emerald-300">{email}</span> and
          choose a new password.
        </p>
      </div>

      <form
        id="reset-password-form"
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          handleResetPassword();
        }}
      >
        {/* OTP slots */}
        <fieldset className="flex flex-col gap-2">
          <legend className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 ml-1 mb-2">
            Verification code
          </legend>
          <div className="flex items-center justify-between gap-1 md:gap-3 sm:justify-start">
            {otpDigits.map((digit, index) => (
              <input
                key={`otp-digit-${index + 1}`}
                ref={(element) => {
                  otpInputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={index === 0 ? 6 : 1}
                disabled={
                  index > 0 && otpDigits.slice(0, index).some((value) => !value)
                }
                value={digit}
                aria-label={`Verification digit ${index + 1} of 6`}
                onChange={(event) => updateOtpAt(index, event.target.value)}
                onKeyDown={(event) => handleOtpKeyDown(index, event)}
                onPaste={(event) => handleOtpPaste(index, event)}
                onFocus={(event) => event.currentTarget.select()}
                className={`h-11 w-11 md:h-12 md:w-12 rounded-xl border-2 text-center text-lg font-semibold shadow-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-40 ${
                  digit
                    ? "border-emerald-500/60 bg-emerald-50/70 text-slate-900 dark:bg-emerald-950/30 dark:text-white"
                    : "border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                }`}
              />
            ))}
          </div>
          {expiresAt && !isOtpExpired && (
            <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 ml-1 mt-1.5">
              Code expires in{" "}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {formatRemainingTime()}
              </span>
            </p>
          )}
          {isOtpExpired && (
            <p className="text-amber-600 dark:text-amber-400 text-md sm:text-base ml-1 mt-1.5">
              This code has expired. Please resend a new one.
            </p>
          )}
        </fieldset>

        {/* New password */}
        <div className="relative group">
          <label
            htmlFor="newPassword"
            className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400"
          >
            New password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            placeholder=" "
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value);
              setError("");
            }}
            autoComplete="off"
            className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 pr-12 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
          />
          <button
            type="button"
            onClick={() => setShowNewPassword((visible) => !visible)}
            disabled={resetPending}
            aria-label={
              showNewPassword ? "Hide new password" : "Show new password"
            }
            className="absolute right-3 bottom-3 text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {/* Confirm password */}
        <div className="relative group">
          <label
            htmlFor="confirmPassword"
            className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400"
          >
            Confirm new password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder=" "
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setError("");
            }}
            autoComplete="off"
            className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 pr-12 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((visible) => !visible)}
            disabled={resetPending}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            className="absolute right-3 bottom-3 text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <p className="text-red-500 text-sm ml-1">{error}</p>}

        {/* Actions */}
        <div className="flex gap-3 mt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendPending}
            className="flex-1 h-12 rounded-full text-md border-2 border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-400 hover:border-emerald-300 dark:hover:border-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 transition-all duration-200 disabled:opacity-50"
          >
            {resendPending ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner />
                Sending...
              </span>
            ) : (
              "Resend code"
            )}
          </button>

          <Button
            type="submit"
            form="reset-password-form"
            disabled={resetPending || isOtpExpired || !isOtpComplete}
            className="flex-1 h-12 text-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-full tracking-wide transition-all duration-200 shadow-lg shadow-emerald-500/25"
          >
            {resetPending ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner />
                Resetting...
              </span>
            ) : (
              "Reset password"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
