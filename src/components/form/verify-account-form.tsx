"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useResendRegistrationOtp, useVerifyAccount } from "@/hooks";
import { getErrorMessage } from "@/lib/utils";

export default function VerifyAccountForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [otpDigits, setOtpDigits] = useState(() =>
    Array.from({ length: 6 }, () => ""),
  );
  const otp = otpDigits.join("");
  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [isInvalid, setIsInvalid] = useState(false);
  const [expiresAt, setExpiresAt] = useState(
    searchParams.get("expiresAt") ?? "",
  );
  const [remaining, setRemaining] = useState(0);

  const { mutate: resendOtp, isPending: resendPending } =
    useResendRegistrationOtp();
  const { mutate: verify, isPending: verifyPending } = useVerifyAccount();

  const email = searchParams.get("email") ?? "";

  useEffect(() => {
    if (!email) return;

    const frameId = window.requestAnimationFrame(() => {
      otpInputRefs.current[0]?.focus();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [email]);

  const updateOtpAt = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6 - index);

    if (!digits) {
      setOtpDigits((current) =>
        current.map((digit, slot) => (slot >= index ? "" : digit)),
      );
      setIsInvalid(false);
      return;
    }

    setOtpDigits((current) => {
      const next = [...current];
      for (let offset = 0; offset < digits.length; offset++) {
        next[index + offset] = digits[offset] ?? "";
      }
      return next;
    });
    setIsInvalid(false);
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
      setIsInvalid(false);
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
    if (!email) {
      router.replace("/register");
    }
  }, [email, router]);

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

  const isOtpExpired = Boolean(expiresAt) && remaining <= 0;

  const formatRemainingTime = () => {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleVerify = () => {
    if (otp.length !== 6) {
      setIsInvalid(true);
      return;
    }

    verify(
      { email, otp },
      {
        onSuccess: () => {
          toast.add({
            title: "Email verified",
            description: "Your account is now active.",
            type: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["USER"] });
          router.push("/dashboard");
        },
        onError: (error) => {
          toast.add({
            title: "Verification failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleResend = () => {
    resendOtp(
      { email },
      {
        onSuccess: (response) => {
          toast.add({
            title: "Code sent",
            description: "A new verification code has been sent to your email.",
            type: "success",
          });
          setOtpDigits(Array.from({ length: 6 }, () => ""));
          setIsInvalid(false);

          if (response.data?.expiresAt) {
            setExpiresAt(response.data.expiresAt);
          }
        },
        onError: (error) => {
          toast.add({
            title: "Could not resend code",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  if (!email) {
    return null;
  }

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7 dark:border-slate-800 dark:bg-slate-950">
      {/* Icon badge */}
      <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Verify your email
        </h1>
        <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {email}
          </span>
        </p>
      </div>

      <form
        id="otp-form"
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          handleVerify();
        }}
      >
        {/* OTP slots */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="otp"
            className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 ml-1"
          >
            Verification code
          </label>
          <div
            role="group"
            aria-label="Verification code"
            className="flex items-center justify-between gap-1 md:gap-3 sm:justify-start"
          >
            {otpDigits.map((digit, index) => (
              <input
                key={`otp-digit-${index + 1}`}
                ref={(element) => {
                  otpInputRefs.current[index] = element;
                }}
                id={index === 0 ? "otp" : undefined}
                name={index === 0 ? "otp" : undefined}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={index === 0 ? 6 : 1}
                disabled={
                  index > 0 && otpDigits.slice(0, index).some((value) => !value)
                }
                value={digit}
                aria-label={`Verification digit ${index + 1} of 6`}
                aria-invalid={isInvalid}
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

          {isInvalid && (
            <p className="text-red-500 text-xs ml-1">
              Please enter the 6-digit code.
            </p>
          )}
          {isOtpExpired ? (
            <p className="text-amber-600 dark:text-amber-400 text-md sm:text-base ml-1 mt-1.5">
              This code has expired. Please request a new one.
            </p>
          ) : (
            expiresAt && (
                <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 ml-1 mb-1.5">
                Code expires in{" "}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatRemainingTime()}
                </span>
              </p>
            )
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleResend}
            disabled={resendPending}
            className="flex-1 h-12 rounded-full border-2 border-slate-200 dark:border-slate-700 text-md font-semibold text-slate-600 dark:text-slate-400 hover:border-emerald-300 dark:hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-300 transition-all duration-200 disabled:opacity-50"
          >
            {resendPending ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner />
                Resending...
              </span>
            ) : (
              "Resend code"
            )}
          </button>

          <Button
            type="submit"
            form="otp-form"
            disabled={verifyPending || isOtpExpired}
            className="flex-1 h-12 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-full text-md tracking-wide transition-all duration-200 shadow-lg shadow-emerald-500/25"
          >
            {verifyPending ? (
              <>
                <Spinner />
                Verifying...
              </>
            ) : (
              "Verify"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
