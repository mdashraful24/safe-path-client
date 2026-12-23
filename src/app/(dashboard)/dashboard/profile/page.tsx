"use client";

import { useQueryClient } from "@tanstack/react-query";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Mail,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UpdateProfilePayload } from "@/api";
import { ProfileSkeleton } from "@/components/skeletons/dashboard-skeletons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ImageUploadField from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import UserAvatar from "@/components/ui/user-avatar";
import {
  useGetMe,
  useRemoveProfileImage,
  useRequestAccountDeletion,
  useUpdateProfile,
  useVerifyEmailChange,
} from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import {
  deletionRequestSchema,
  emailChangeSchema,
  passwordChangeSchema,
} from "@/validation";

const panelClassName =
  "rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900";

const labelClassName =
  "text-xs font-semibold uppercase text-slate-600 dark:text-slate-300/80";

const inputClassName =
  "h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800/80 border-0 md:text-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 transition-all placeholder:text-lg placeholder:text-slate-600 dark:placeholder:text-slate-300";

type SettingsTab = "profile" | "security" | "danger";

const tabs: Array<{
  id: SettingsTab;
  label: string;
  icon: typeof User;
}> = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: KeyRound },
    { id: "danger", label: "Danger zone", icon: Trash2 },
  ];

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useGetMe();
  const user = data?.data;

  const [name, setName] = useState("");
  const [image, setImage] = useState<File | undefined>();
  const [email, setEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [otp, setOtp] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const updateProfile = useUpdateProfile();
  const removeImage = useRemoveProfileImage();
  const verifyEmail = useVerifyEmailChange();
  const requestDeletion = useRequestAccountDeletion();

  if (!user) return <ProfileSkeleton />;

  const isGoogleAccount = user.authProvider === "GOOGLE";
  const isAdmin = user.role === "ADMIN";
  const deletionPending = user.status === "PENDING_DELETION";

  const handleProfileUpdate = () => {
    const trimmedName = name.trim();
    const payload: UpdateProfilePayload = {};

    if (trimmedName && trimmedName !== user.name) {
      payload.name = trimmedName;
    }

    if (!payload.name && !image) {
      toast.add({
        title: "Nothing to update",
        description: "Change your name or choose a new profile picture.",
        type: "info",
      });
      return;
    }

    updateProfile.mutate(
      { payload, image },
      {
        onSuccess: (response) => {
          setName("");
          setImage(undefined);
          toast.add({
            title: "Profile updated",
            description: response.message,
            type: "success",
          });
        },
        onError: (error) => {
          toast.add({
            title: "Update failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleRemoveImage = () => {
    removeImage.mutate(undefined, {
      onSuccess: () => {
        toast.add({
          title: "Profile picture removed",
          description: "Your profile picture was removed.",
          type: "success",
        });
      },
      onError: (error) => {
        toast.add({
          title: "Could not remove picture",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  const handleEmailChange = () => {
    const result = emailChangeSchema.safeParse({
      email,
      currentPassword: emailPassword,
    });

    if (!result.success) {
      toast.add({
        title: "Check your input",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    updateProfile.mutate(
      { payload: result.data },
      {
        onSuccess: (response) => {
          setShowEmailVerification(true);
          setEmail("");
          setEmailPassword("");
          toast.add({
            title: "Verification required",
            description: response.message,
            type: "success",
          });
        },
        onError: (error) => {
          toast.add({
            title: "Email change failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleVerifyEmail = () => {
    verifyEmail.mutate(otp, {
      onSuccess: () => {
        toast.add({
          title: "Email changed",
          description: "Please log in again with your new email.",
          type: "success",
        });
        router.push("/login");
      },
      onError: (error) => {
        toast.add({
          title: "Verification failed",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  const handlePasswordChange = () => {
    const result = passwordChangeSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    if (!result.success) {
      toast.add({
        title: "Check your input",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    updateProfile.mutate(
      {
        payload: {
          currentPassword: result.data.currentPassword,
          newPassword: result.data.newPassword,
        },
      },
      {
        onSuccess: () => {
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          toast.add({
            title: "Password updated",
            description: "Your password has been changed.",
            type: "success",
          });
        },
        onError: (error) => {
          toast.add({
            title: "Password change failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleDeleteAccount = () => {
    const result = deletionRequestSchema.safeParse({ reason: deleteReason });

    if (!result.success) {
      toast.add({
        title: "Check your reason",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    requestDeletion.mutate(result.data.reason, {
      onSuccess: () => {
        setDeleteOpen(false);
        queryClient.removeQueries({ queryKey: ["USER"] });
        toast.add({
          title: "Deletion requested",
          description: "Your account is restricted while an admin reviews it.",
          type: "success",
        });
        router.push("/login");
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

  const accountFacts = [
    {
      label: "Email status",
      value: user.emailVerified ? "Verified" : "Not verified",
      icon: CheckCircle2,
    },
    { label: "Member since", value: formatDate(user.createdAt), icon: User },
    {
      label: "Last sign-in",
      value: formatDateTime(user.lastLoginAt),
      icon: Shield,
    },
    {
      label: "Sign-in method",
      value: isGoogleAccount ? "Google" : "Email & password",
      icon: Mail,
    },
  ];

  return (
    <div className="mx-auto flex w-full flex-col gap-6 pb-12">
      <section className={panelClassName}>
        <div className="relative overflow-hidden rounded-t-3xl bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_40%),linear-gradient(to_right,rgba(248,250,252,1),rgba(255,255,255,1))] px-6 py-6 dark:bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_35%),linear-gradient(to_right,rgba(15,23,42,0.9),rgba(15,23,42,0.7))] sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <UserAvatar
                name={user.name}
                imageUrl={user.imageUrl}
                variant="profile"
              />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {humanize(user.role)}
                </span>
                <h1 className="mt-1 truncate text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {user.name}
                </h1>
                <p className="truncate text-[1.1rem] text-slate-600 dark:text-slate-300">
                  {user.email}
                </p>
              </div>
            </div>
            <span
              className={
                deletionPending
                  ? "inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300"
                  : "inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              }
            >
              <CheckCircle2 className="size-3.5" />
              {humanize(user.status)}
            </span>
          </div>
        </div>

        <div className="grid gap-3 border-t border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
          {accountFacts.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                <Icon className="size-4 text-emerald-500" />
                {label}
              </div>
              <p className="mt-2 truncate text-lg font-semibold text-slate-900 dark:text-white">
                {value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {deletionPending && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Deletion review in progress</p>
            <p className="mt-0.5 text-xs text-amber-700/90 dark:text-amber-300/80">
              Some account actions are restricted while an administrator reviews
              your request.
            </p>
          </div>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-label="Account settings sections"
          className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible"
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2 text-left transition-colors lg:w-full ${isActive
                  ? id === "danger"
                    ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 font-semibold"
                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                  }`}
              >
                <Icon className="size-4.5 shrink-0" />
                <span className="flex flex-col">
                  <span className="text-lg">{label}</span>
                  {/* <span className="hidden text-sm opacity-70 lg:block">
                    {hint}
                  </span> */}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          {activeTab === "profile" && (
            <>
              <section className={panelClassName}>
                <div className="flex items-center gap-4 border-b border-slate-100 p-6 dark:border-slate-800">
                  <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 sm:flex">
                    <User className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                      Profile details
                    </h2>
                    <p className="mt-0.5 text-[1.1rem] text-slate-600 dark:text-slate-300">
                      Change how your name and photo appear across SafePath.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-6 p-6">
                  <div className="flex flex-col gap-2">
                    <label className={labelClassName} htmlFor="profile-name">
                      Full Name
                    </label>
                    <Input
                      id="profile-name"
                      value={name}
                      placeholder={user.name}
                      onChange={(event) => setName(event.target.value)}
                      className={inputClassName}
                    />
                    <p className="text-sm text-slate-600 dark:text-slate-300/80">
                      Leave blank to keep your current name.
                    </p>
                  </div>

                  <ImageUploadField
                    id="profile-image"
                    label="Profile photo"
                    hint="JPG, PNG or WebP. Click or drop an image here."
                    value={image}
                    onChange={setImage}
                    existingImageUrl={user.imageUrl}
                    onRemoveExisting={handleRemoveImage}
                    disabled={removeImage.isPending}
                  />
                </div>

                <div className="flex flex-col items-end justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
                  {/* <p className="text-xs text-slate-600 dark:text-slate-300/80">
                    Your name and photo are updated together.
                  </p> */}
                  <Button
                    type="button"
                    disabled={updateProfile.isPending}
                    onClick={handleProfileUpdate}
                    className="w-full rounded-full bg-emerald-600 px-6 text-[1.07rem] font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 sm:w-auto"
                  >
                    {updateProfile.isPending ? (
                      <>
                        <Spinner />
                        <span>Saving changes...</span>
                      </>
                    ) : (
                      "Save Profile"
                    )}
                  </Button>
                </div>
              </section>

              <section className="flex items-start gap-4 rounded-3xl border border-emerald-200/70 bg-emerald-50/60 p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Shield className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                    Need help with your account?
                  </h3>
                  <p className="mt-0.5 text-[1.1rem] leading-6 text-emerald-800/80 dark:text-emerald-100/70">
                    Contact the SafePath team if you notice unusual activity or
                    need assistance securing your account.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                  >
                    Contact support
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </section>
            </>
          )}

          {activeTab === "security" && (
            <section className={panelClassName}>
              <div className="flex items-center gap-4 border-b border-slate-100 p-6 dark:border-slate-800">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                  <KeyRound className="size-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Security & Credentials
                  </h2>
                  <p className="mt-0.5 text-[1.1rem] text-slate-600 dark:text-slate-300">
                    {isGoogleAccount
                      ? "This account is authenticated through Google."
                      : isAdmin
                        ? "Admins must request credential updates from a super admin."
                        : "Update your email address or password."}
                  </p>
                </div>
              </div>

              <div className="p-6">
                {isGoogleAccount ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 p-5 dark:border-sky-900/60 dark:bg-sky-950/20">
                    <Mail className="mt-0.5 size-5 shrink-0 text-sky-600 dark:text-sky-400" />
                    <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                      Google accounts do not use SafePath passwords. To update
                      account details, manage your profile in Google Account
                      settings.
                    </p>
                  </div>
                ) : isAdmin ? (
                  <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex items-start gap-3">
                      <Shield className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
                        As an Administrator, email and password modifications
                        require Super Admin verification for security auditing.
                      </p>
                    </div>
                    <Link
                      href="/admin/change-request"
                      className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25"
                    >
                      Submit a change request
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/30">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                          <label className={labelClassName} htmlFor="new-email">
                            New email
                          </label>
                          <Input
                            id="new-email"
                            type="email"
                            placeholder={user.email}
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className={inputClassName}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label
                            className={labelClassName}
                            htmlFor="email-password"
                          >
                            Current password
                          </label>
                          <Input
                            id="email-password"
                            type="password"
                            placeholder="Enter your password"
                            value={emailPassword}
                            onChange={(event) =>
                              setEmailPassword(event.target.value)
                            }
                            className={inputClassName}
                          />
                        </div>
                      </div>
                      <div className="flex items-end justify-end">
                        <Button
                          type="button"
                          disabled={updateProfile.isPending}
                          onClick={handleEmailChange}
                          className="w-full rounded-full sm:w-auto bg-emerald-600 px-4 text-md font-semibold hover:bg-emerald-500"
                        >
                          Send Verification Code
                        </Button>
                      </div>
                    </div>

                    {showEmailVerification && (
                      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                        <div className="flex items-start gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            <Mail className="size-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
                              Verify your new email
                            </h4>
                            <p className="mt-0.5 text-sm text-emerald-700 dark:text-emerald-400">
                              We sent a 6-digit confirmation code to your new
                              address.
                            </p>
                          </div>
                        </div>
                        <InputOTP
                          maxLength={6}
                          value={otp}
                          onChange={setOtp}
                          pattern={REGEXP_ONLY_DIGITS}
                          autoFocus
                        >
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                        <div>
                          <Button
                            type="button"
                            disabled={verifyEmail.isPending || otp.length !== 6}
                            onClick={handleVerifyEmail}
                            className="w-full rounded-full bg-emerald-600 font-semibold text-white hover:bg-emerald-500 sm:w-auto"
                          >
                            {verifyEmail.isPending ? (
                              <>
                                <Spinner />
                                <span>Verifying...</span>
                              </>
                            ) : (
                              "Confirm & Apply Email"
                            )}
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/30">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-2">
                          <label
                            className={labelClassName}
                            htmlFor="current-password"
                          >
                            Current password
                          </label>
                          <Input
                            id="current-password"
                            type="password"
                            placeholder="Current password"
                            value={currentPassword}
                            onChange={(event) =>
                              setCurrentPassword(event.target.value)
                            }
                            className={inputClassName}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label
                            className={labelClassName}
                            htmlFor="new-password"
                          >
                            New password
                          </label>
                          <Input
                            id="new-password"
                            type="password"
                            placeholder="New password"
                            value={newPassword}
                            onChange={(event) =>
                              setNewPassword(event.target.value)
                            }
                            className={inputClassName}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label
                            className={labelClassName}
                            htmlFor="confirm-password"
                          >
                            Confirm password
                          </label>
                          <Input
                            id="confirm-password"
                            type="password"
                            placeholder="Confirm password"
                            value={confirmPassword}
                            onChange={(event) =>
                              setConfirmPassword(event.target.value)
                            }
                            className={inputClassName}
                          />
                        </div>
                      </div>
                      <div className="flex items-end justify-end">
                        <Button
                          type="button"
                          disabled={updateProfile.isPending}
                          onClick={handlePasswordChange}
                          className="w-full rounded-full sm:w-auto bg-emerald-600 px-4 text-md font-semibold hover:bg-emerald-500"
                        >
                          Update Password
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === "danger" && (
            <section className="overflow-hidden rounded-3xl border border-rose-200/80 bg-white shadow-xs dark:border-rose-900/50 dark:bg-slate-900">
              <div className="flex items-center gap-4 border-b border-rose-100 bg-rose-50/50 p-6 dark:border-rose-900/40 dark:bg-rose-950/15">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  <AlertTriangle className="size-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-rose-900 dark:text-rose-300">
                    Delete your account
                  </h2>
                  <p className="mt-0.5 text-[1.1rem] text-rose-600 dark:text-rose-400/80">
                    This action requires administrator approval and cannot be
                    undone once completed.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-5 p-6">
                <p className="text-lg leading-relaxed tracking-wide text-slate-600 dark:text-slate-300">
                  Once approved, your profile will be deactivated and you will
                  lose access to your reports and comments. <br/> You can restore your
                  account during the grace window from the login page.
                </p>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <input
                    type="checkbox"
                    checked={deleteConfirmed}
                    disabled={deletionPending}
                    onChange={(event) =>
                      setDeleteConfirmed(event.target.checked)
                    }
                    className="size-4 accent-rose-600"
                  />
                  <span className="text-[1.05rem] text-slate-700 dark:text-slate-300">
                    I understand that my account will be restricted immediately
                    while administrators review this request.
                  </span>
                </label>

                <div className="flex items-end justify-end">
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={!deleteConfirmed || deletionPending}
                    onClick={() => setDeleteOpen(true)}
                    className="w-full rounded-full font-semibold sm:w-auto px-4"
                  >
                    Request Deletion
                  </Button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Request Account Deletion?</DialogTitle>
            <DialogDescription className="text-[1.05rem] text-slate-700 dark:text-slate-300/85">
              Your account will be restricted immediately while administrators
              process your request. You may optionally provide a reason below.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Tell us why you are requesting account deletion (optional)"
            value={deleteReason}
            onChange={(event) => setDeleteReason(event.target.value)}
            className="min-h-24 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-emerald-500 md:text-lg text-slate-900 dark:text-white focus-visible:ring-emerald-500 transition-all placeholder:text-[1rem] placeholder:text-slate-600 dark:placeholder:text-slate-300"
          />
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="rounded-full py-4 px-3 text-[1rem]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={requestDeletion.isPending}
              onClick={handleDeleteAccount}
              className="rounded-full py-4 px-3 text-[1rem] font-semibold"
            >
              {requestDeletion.isPending ? (
                <>
                  <Spinner />
                  <span>Submitting...</span>
                </>
              ) : (
                "Submit Deletion Request"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
