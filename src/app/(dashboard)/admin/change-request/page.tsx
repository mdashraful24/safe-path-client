"use client";

import {
  ArrowRight,
  Check,
  Clock3,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/ui/select-field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateAdminChangeRequest } from "@/hooks";
import { getErrorMessage } from "@/lib/utils";
import type { AdminChangeRequestPayload } from "@/types";
import { adminChangeRequestSchema } from "@/validation";

const changeTypeOptions: Array<{
  value: AdminChangeRequestPayload["type"];
  label: string;
}> = [
    { value: "EMAIL", label: "Email" },
    { value: "PASSWORD", label: "Password" },
  ];

export default function ChangeRequestBodyPage() {
  const [type, setType] = useState<AdminChangeRequestPayload["type"]>("EMAIL");
  const [reason, setReason] = useState("");
  const [requestedEmail, setRequestedEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const createRequest = useCreateAdminChangeRequest();

  const handleSubmit = () => {
    const payload: AdminChangeRequestPayload =
      type === "EMAIL"
        ? { type: "EMAIL", reason, requestedEmail }
        : { type: "PASSWORD", reason, newPassword };

    const result = adminChangeRequestSchema.safeParse(payload);

    if (!result.success) {
      toast.add({
        title: "Check your input",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    createRequest.mutate(result.data, {
      onSuccess: (response) => {
        toast.add({
          title: "Request submitted",
          description: response.message,
          type: "success",
        });
        setReason("");
        setRequestedEmail("");
        setNewPassword("");
      },
      onError: (error) => {
        toast.add({
          title: "Request failed",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="space-y-3">
        {/* <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300">
          <ShieldCheck aria-hidden="true" className="size-4" />
          Account security
        </div> */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Change request
          </h1>
          <p className="pt-1 text-[1.1rem] text-slate-600 dark:text-slate-300 sm:text-lg">
            Ask a super admin to update your email or password.
          </p>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
        <Card className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 p-0 gap-0">
          <CardHeader className="bg-slate-50/70 px-6 py-4 border-b border-slate-100 dark:border-slate-800 dark:bg-slate-950/40 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {type === "EMAIL" ? (
                  <Mail aria-hidden="true" className="size-5" />
                ) : (
                  <KeyRound aria-hidden="true" className="size-5" />
                )}
              </div>
              <div>
                <CardTitle className="text-xl font-semibold">
                  Request an account update
                </CardTitle>
                <CardDescription className="text-[1.1rem] leading-relaxed text-slate-600 dark:text-slate-300">
                  Your current credentials remain active until a super admin
                  reviews your request.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-6 px-6 py-6 sm:px-8 sm:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                  htmlFor="change-type"
                >
                  What would you like to change?
                </label>
                <SelectField
                  id="change-type"
                  options={changeTypeOptions}
                  value={type}
                  onValueChange={(value) => setType(value)}
                />
              </div>

              {type === "EMAIL" ? (
                <div className="flex flex-col gap-2">
                  <label
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                    htmlFor="new-email"
                  >
                    New email address
                  </label>
                  <Input
                    id="new-email"
                    type="email"
                    placeholder="name@example.com"
                    value={requestedEmail}
                    onChange={(event) => setRequestedEmail(event.target.value)}
                  />
                  <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
                    Use an address you can access.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <label
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                    htmlFor="new-password"
                  >
                    New password
                  </label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                  />
                  <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
                    Your new password will be applied after approval.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                htmlFor="change-reason"
              >
                Reason for this request
              </label>
              <Textarea
                id="change-reason"
                placeholder="Briefly explain why you need this change."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
              <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
                This helps the super admin review your request.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                size="lg"
                className="h-11 w-fit font-semibold rounded-xl px-4"
                disabled={createRequest.isPending}
                onClick={handleSubmit}
              >
                {createRequest.isPending ? (
                  <span className="flex items-center gap-2">
                    <Spinner />
                    Submitting request...
                  </span>
                ) : (
                  <>
                    Submit request
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <aside className="flex flex-col gap-4">
          <Card className="rounded-3xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 p-0 gap-0">
            <CardHeader className="px-6 pt-6">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Clock3 aria-hidden="true" className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold">
                    What happens next?
                  </CardTitle>
                  <CardDescription className="text-[1.1rem] leading-relaxed text-slate-600 dark:text-slate-300">
                    A simple, secure review process.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-5">
              <ol className="space-y-5">
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    1
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[1.1rem] font-semibold text-slate-800 dark:text-slate-100">
                      Send your request
                    </p>
                    <p className="text-[1rem] leading-5 text-slate-600 dark:text-slate-400">
                      Provide the new details and a short reason.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    2
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[1.1rem] font-semibold text-slate-800 dark:text-slate-100">
                      Wait for review
                    </p>
                    <p className="text-[1rem] leading-5 text-slate-600 dark:text-slate-400">
                      A super admin will review and approve or reject it.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    3
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[1.1rem] font-semibold text-slate-800 dark:text-slate-100">
                      Change takes effect
                    </p>
                    <p className="text-[1rem] leading-5 text-slate-600 dark:text-slate-400">
                      Your current sign-in stays available until approval.
                    </p>
                  </div>
                </li>
              </ol>
            </CardContent>
          </Card>

          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/40">
            <div className="flex gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm dark:bg-emerald-900 dark:text-emerald-300">
                <Check aria-hidden="true" className="size-4" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-emerald-950 dark:text-emerald-200">
                  Your account stays protected
                </h2>
                <p className="text-[1rem] leading-5 text-emerald-900/80 dark:text-emerald-200/75">
                  Changes are not applied until they have been reviewed by a
                  super admin.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div >
  );
}
