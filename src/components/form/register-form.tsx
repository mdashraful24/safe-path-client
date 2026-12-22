"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useRegistration } from "@/hooks";
import { getErrorMessage } from "@/lib/utils";
import { registrationSchema } from "@/validation";

const passwordRequirements = [
  {
    label: "At least 8 characters",
    isMet: (value: string) => value.length >= 8,
  },
  {
    label: "One lowercase letter",
    isMet: (value: string) => /[a-z]/.test(value),
  },
  {
    label: "One uppercase letter",
    isMet: (value: string) => /[A-Z]/.test(value),
  },
  { label: "One number", isMet: (value: string) => /[0-9]/.test(value) },
  {
    label: "One special character",
    isMet: (value: string) => /[^A-Za-z0-9]/.test(value),
  },
  {
    label: "Up to 72 characters",
    isMet: (value: string) => value.length > 0 && value.length <= 72,
    showWhenTouched: true,
  },
];

export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { mutate: registration, isPending } = useRegistration();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: registrationSchema,
    },
    onSubmit: async ({ value }) => {
      registration(
        {
          name: value.name,
          email: value.email,
          password: value.password,
        },
        {
          onSuccess: (response) => {
            toast.add({
              title: "Registration successful",
              description:
                "Check your email for the verification code to activate your account.",
              type: "success",
            });

            const params = new URLSearchParams({
              email: value.email,
              expiresAt: response.data?.expiresAt ?? "",
            });

            router.push(`/register/verify-account?${params.toString()}`);
          },
          onError: (error) => {
            toast.add({
              title: "Registration failed",
              description: getErrorMessage(error),
              type: "error",
            });
          },
        },
      );
    },
  });
  const passwordValue = useStore(form.store, (state) => state.values.password);

  return (
    <div className="flex flex-col gap-7 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] sm:p-7 dark:border-slate-800 dark:bg-slate-950">
      {/* Heading */}
      <div className="flex flex-col items-center justify-center gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create an account
        </h1>
        <p className="text-md md:text-lg leading-relaxed text-slate-700 sm:text-base dark:text-slate-300 text-center">
          Join SafePath to report and follow safety incidents.
        </p>
      </div>

      {/* Form */}
      <form
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
      >
        {/* Full name */}
        <form.Field name="name">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <div className="flex flex-col gap-1">
                <div className="relative group">
                  <label
                    htmlFor={field.name}
                    className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400 transition-all"
                  >
                    Full name
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type="text"
                    placeholder=" "
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 text-sm text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
                  />
                </div>
                {isInvalid && field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm mt-0.5 ml-1">
                    {field.state.meta.errors
                      .map((e) => (typeof e === "string" ? e : e?.message))
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        {/* Email */}
        <form.Field name="email">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <div className="flex flex-col gap-1">
                <div className="relative group">
                  <label
                    htmlFor={field.name}
                    className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400 transition-all"
                  >
                    Email address
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type="email"
                    placeholder=" "
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 text-sm text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
                  />
                </div>
                {isInvalid && field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm mt-0.5 ml-1">
                    {field.state.meta.errors
                      .map((e) => (typeof e === "string" ? e : e?.message))
                      .filter(Boolean)
                      .join(" ")}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        {/* Password */}
        <form.Field name="password">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <div className="flex flex-col gap-1">
                <div className="relative group">
                  <label
                    htmlFor={field.name}
                    className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400 transition-all"
                  >
                    Password
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={showPassword ? "text" : "password"}
                    aria-describedby={`${field.name}-requirements`}
                    placeholder=" "
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 pr-12 text-sm text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 bottom-3 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div
                  id={`${field.name}-requirements`}
                  className="mt-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60 shadow"
                >
                  {/* <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                    Password requirements
                  </p> */}
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-2">
                    {passwordRequirements.map(
                      ({ label, isMet, showWhenTouched }) => {
                        const met = isMet(field.state.value);
                        const showMet =
                          met &&
                          (!showWhenTouched || field.state.meta.isTouched);
                        const statusClass = showMet
                          ? "text-emerald-600 dark:text-emerald-400"
                          : isInvalid
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-500 dark:text-slate-400";

                        return (
                          <li
                            key={label}
                            className={`flex items-center gap-1.5 text-xs font-semibold ${statusClass}`}
                          >
                            {showMet ? (
                              <Check
                                aria-hidden="true"
                                className="size-4 shrink-0"
                              />
                            ) : (
                              <Circle
                                aria-hidden="true"
                                className="size-3 shrink-0"
                              />
                            )}
                            <span>{label}</span>
                          </li>
                        );
                      },
                    )}
                  </ul>
                </div>
              </div>
            );
          }}
        </form.Field>

        {/* Confirm password */}
        <form.Field name="confirmPassword">
          {(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;
            const showMatchState =
              field.state.meta.isTouched && field.state.value.length > 0;
            const passwordsMatch = field.state.value === passwordValue;

            return (
              <div className="flex flex-col gap-1">
                <div className="relative group">
                  <label
                    htmlFor={field.name}
                    className="absolute left-4 top-2 font-semibold text-slate-700 dark:text-slate-400 transition-all"
                  >
                    Confirm password
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder=" "
                    value={field.state.value}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border-0 border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 px-4 pt-9 pb-3 pr-12 text-sm text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:bg-emerald-50/30 dark:focus:bg-emerald-950/30 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 bottom-3 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
                {isInvalid && field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm mt-0.5 ml-1">
                    {field.state.meta.errors
                      .map((e) => (typeof e === "string" ? e : e?.message))
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                )}
                {!isInvalid && showMatchState && (
                  <p
                    className={`text-sm mt-0.5 ml-1 ${
                      passwordsMatch
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-500"
                    }`}
                  >
                    {passwordsMatch
                      ? "Passwords match."
                      : "Passwords do not match."}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-full text-lg tracking-wide transition-all duration-200 shadow-lg shadow-emerald-500/25 mt-3"
        >
          {isPending ? (
            <>
              <Spinner />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      {/* Divider */}
      {/* <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-100" />
        <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">
          or continue with
        </span>
        <div className="h-px flex-1 bg-slate-100" />
      </div> */}

      {/* Google */}
      {/* <GoogleLoginComponent /> */}

      {/* Footer link */}
      <p className="text-center text-md text-slate-600 dark:text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-emerald-300 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
