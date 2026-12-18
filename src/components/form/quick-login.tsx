"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useLogin } from "@/hooks";
import { getErrorMessage } from "@/lib/utils";

export interface DemoAccount {
  label: string;
  email: string;
  password: string;
}

export default function QuickLogin({
  accounts,
  disabled = false,
  onPendingChange,
}: {
  accounts: DemoAccount[];
  disabled?: boolean;
  onPendingChange?: (pending: boolean) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const { mutate: login, isPending } = useLogin();

  if (accounts.length === 0) {
    return null;
  }

  const handleQuickLogin = (account: DemoAccount) => {
    setPendingEmail(account.email);
    onPendingChange?.(true);

    login(
      {
        email: account.email,
        password: account.password,
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Login successful",
            description: `Logged in as ${account.label}.`,
            type: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["USER"] });
          router.push("/dashboard");
        },
        onError: (error) => {
          toast.add({
            title: "Login failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
        onSettled: () => {
          setPendingEmail(null);
          onPendingChange?.(false);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-5 pt-2">
      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-400 dark:bg-slate-700" />
        <span className="text-center text-xs font-medium tracking-wide text-foreground uppercase">
          Quick login (demo)
        </span>
        <div className="h-px flex-1 bg-slate-400 dark:bg-slate-700" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {accounts.map((account) => {
          const isCurrent = pendingEmail === account.email;

          return (
            <Button
              key={account.email}
              type="button"
              variant="outline"
              size="lg"
              disabled={disabled || isPending}
              onClick={() => handleQuickLogin(account)}
              className="font-semibold hover:bg-emerald-50 hover:text-emerald-600 focus:bg-emerald-100 focus:text-emerald-700 dark:hover:bg-emerald-950 dark:hover:text-emerald-400 dark:focus:bg-emerald-900 dark:focus:text-emerald-300 hover:border-emerald-400 border-gray-300 dark:border-gray-600 shadow"
            >
              {isCurrent ? (
                <span className="flex items-center justify-center gap-2">
                  <Spinner />
                  Logging...
                </span>
              ) : (
                account.label
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
