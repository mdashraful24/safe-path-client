"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useGoogleOAuth } from "@/hooks";
import { getErrorMessage } from "@/lib/utils";

export default function GoogleLoginComponent({
  disabled = false,
  onPendingChange,
}: {
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);
  const { mutate: googleLogin } = useGoogleOAuth();

  const resetPending = () => {
    setIsPending(false);
    onPendingChange?.(false);
  };

  const handleSuccess = (tokenResponse: { access_token?: string }) => {
    const accessToken = tokenResponse.access_token;

    if (!accessToken) {
      resetPending();
      toast.add({
        title: "Google Login Failed",
        description:
          "Something went wrong with Google login. Please try again.",
        type: "error",
      });
      return;
    }

    googleLogin(
      { accessToken },
      {
        onSuccess: () => {
          toast.add({
            title: "Google Login Successful",
            description: "You have been successfully logged in.",
            type: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["USER"] });
          router.push("/dashboard");
        },
        onError: (err) => {
          toast.add({
            title: "Google Login Failed",
            description: getErrorMessage(err),
            type: "error",
          });
        },
        onSettled: resetPending,
      },
    );
  };

  const handleError = () => {
    resetPending();
    toast.add({
      title: "Google Login Failed",
      description: "Something went wrong. Please try again.",
      type: "error",
    });
  };

  const login = useGoogleLogin({
    scope: "openid email profile",
    onSuccess: handleSuccess,
    onError: handleError,
    onNonOAuthError: (error) => {
      resetPending();
      if (error.type !== "popup_closed") {
        toast.add({
          title: "Google Login Failed",
          description:
            "Unable to open Google sign-in. Check your browser's pop-up settings and try again.",
          type: "error",
        });
      }
    },
  });

  return (
    <div className="flex flex-col gap-5 pt-2 my-5">
      {/* Divider */}
      <div className="flex items-center gap-3" >
        <div className="h-px flex-1 bg-slate-400 dark:bg-slate-700" />
        <span className="text-center text-xs font-medium tracking-wide text-foreground uppercase">
          or continue with
        </span>
        <div className="h-px flex-1 bg-slate-400 dark:bg-slate-700" />
      </div>

      <button
        type="button"
        disabled={disabled || isPending}
        aria-busy={isPending}
        onClick={() => {
          setIsPending(true);
          onPendingChange?.(true);
          login();
        }}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 text-lg font-semibold text-slate-700 shadow-sm transition hover:bg-emerald-50 hover:border-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-emerald-950"
      >
        {isPending ? (
          <>
            <Spinner />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.99 46.98 31.9 46.98 24.55Z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
              />
            </svg>
            <span>Continue with Google</span>
          </>
        )}
      </button>
    </div>
  );
}
