"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import {
  TableSkeleton,
  UserDetailsSkeleton,
} from "@/components/skeletons/admin-skeletons";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/ui/select-field";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TablePagination from "@/components/ui/table-pagination";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useAdminUserDetails,
  useAdminUsers,
  useGetMe,
  useRestoreDeletedAccount,
  useUpdateUserStatus,
} from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import type { User, UserRole, UserStatus } from "@/types";

const PAGE_SIZE = 10;

const statusOptions: Array<{ value: "" | UserStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "BLOCKED", label: "Blocked" },
  { value: "PENDING_DELETION", label: "Pending deletion" },
  { value: "DELETED", label: "Deleted" },
  { value: "PURGED", label: "Purged" },
];

const roleOptions: Array<{ value: "" | UserRole; label: string }> = [
  { value: "", label: "All roles" },
  { value: "USER", label: "Users" },
  { value: "ADMIN", label: "Admins" },
  { value: "SUPER_ADMIN", label: "Super admins" },
];

export default function AdminUsersPage() {
  const { data: meData } = useGetMe();
  const isSuperAdmin = meData?.data?.role === "SUPER_ADMIN";

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState<"" | UserStatus>("");
  const [role, setRole] = useState<"" | UserRole>("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<User | null>(null);
  const [restoreReason, setRestoreReason] = useState("");

  const { data, isPending } = useAdminUsers({
    page,
    limit: PAGE_SIZE,
    searchTerm: searchTerm || undefined,
    status: status || undefined,
    role: isSuperAdmin ? role || undefined : undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const userDetails = useAdminUserDetails(selectedUserId);
  const updateStatus = useUpdateUserStatus();
  const restoreAccount = useRestoreDeletedAccount();

  const users = data?.data ?? [];
  const meta = data?.meta;
  const detailUser = userDetails.data?.data;
  const hasDeletionInfo = Boolean(
    detailUser?.deletionRequestedAt ||
    detailUser?.deletionRequestReason ||
    detailUser?.deletionApprovedAt ||
    detailUser?.deletedAt ||
    detailUser?.restoreDeadline ||
    detailUser?.restoredAt ||
    detailUser?.purgeAfter ||
    detailUser?.deletionRejectedAt ||
    detailUser?.deletionRejectionReason,
  );

  const handleStatusChange = () => {
    if (!statusTarget) return;

    const nextStatus = statusTarget.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";

    updateStatus.mutate(
      { userId: statusTarget.id, payload: { status: nextStatus } },
      {
        onSuccess: () => {
          toast.add({
            title: "User updated",
            description:
              nextStatus === "BLOCKED"
                ? "The user has been blocked."
                : "The user has been unblocked.",
            type: "success",
          });
          setStatusTarget(null);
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

  const handleRestore = () => {
    if (!restoreTarget) return;

    if (restoreReason.trim().length < 5) {
      toast.add({
        title: "Reason required",
        description: "Please enter at least 5 characters.",
        type: "error",
      });
      return;
    }

    restoreAccount.mutate(
      {
        userId: restoreTarget.id,
        payload: { reason: restoreReason.trim() },
      },
      {
        onSuccess: (response) => {
          toast.add({
            title: "Account restored",
            description: response.message,
            type: "success",
          });
          setRestoreTarget(null);
          setRestoreReason("");
        },
        onError: (error) => {
          toast.add({
            title: "Restore failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="pt-1 text-[1.1rem] text-slate-600 dark:text-slate-300">
          Search accounts, review details, and manage access.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 shadow">
        <div className="relative w-full">
          <Search
            aria-hidden="true"
            className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-600 dark:text-slate-300"
          />
          <Input
            placeholder="Search name or email"
            value={searchTerm}
            className="w-full h-11 rounded-xl bg-slate-100 dark:bg-slate-800/80 border-0 pl-11 md:text-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus-visible:ring-emerald-500/60 transition-all placeholder:text-[1.1rem] placeholder:text-slate-600 dark:placeholder:text-slate-300"
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <SelectField
            aria-label="Filter by status"
            className="w-full sm:w-64 text-[1.1rem]"
            options={statusOptions}
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          {isSuperAdmin && (
            <SelectField
              aria-label="Filter by role"
              className="w-full sm:w-64 text-[1.1rem]"
              options={roleOptions}
              value={role}
              onValueChange={(value) => {
                setRole(value);
                setPage(1);
              }}
            />
          )}
        </div>
      </div>

      {isPending ? (
        <TableSkeleton columns={7} rows={6} label="Loading users" />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  User directory
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Account profiles and access controls
                </p>
              </div>
              {meta && (
                <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {meta.total} {meta.total === 1 ? "user" : "users"}
                </span>
              )}
            </div> */}
            <Table className="min-w-225">
              <TableHeader className="bg-slate-50/80 dark:bg-slate-950/40">
                <TableRow className="border-slate-200 hover:bg-transparent dark:border-slate-800">
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Name
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Email
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Role
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Status
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Joined
                  </TableHead>
                  <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Details
                  </TableHead>
                  <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={7}
                      className="h-32 px-5 text-center text-sm text-muted-foreground"
                    >
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow
                      key={user.id}
                      className="border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40 text-[1.05rem]"
                    >
                      <TableCell className="px-5 py-2">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {user.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-2 text-slate-600 dark:text-slate-300">
                        {user.email}
                      </TableCell>
                      <TableCell className="px-5 py-2">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {humanize(user.role)}
                        </span>
                      </TableCell>
                      <TableCell className="px-5 py-2">
                        <StatusBadge value={user.status} />
                      </TableCell>
                      <TableCell className="px-5 py-2 text-slate-700 dark:text-slate-300">
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="px-5 py-2 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          onClick={() => setSelectedUserId(user.id)}
                          className="font-semibold"
                        >
                          Details
                        </Button>
                      </TableCell>
                      <TableCell className="px-5 py-2 text-right">
                        {(user.status === "ACTIVE" ||
                          user.status === "BLOCKED") && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="lg"
                            onClick={() => setStatusTarget(user)}
                            className="font-semibold"
                          >
                            {user.status === "ACTIVE" ? "Block" : "Unblock"}
                          </Button>
                        )}
                        {user.status === "DELETED" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={() => setRestoreTarget(user)}
                            className="font-semibold"
                          >
                            Restore
                          </Button>
                        )}
                        {user.status === "PENDING_DELETION" && (
                          <Link
                            href="/admin/deletion-requests"
                            className={buttonVariants({
                              variant: "outline",
                              size: "lg",
                            })}
                          >
                            Review request
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            {meta && (
              <TablePagination
                page={page}
                totalPages={meta.totalPages}
                handlePageChange={setPage}
              />
            )}
          </div>
        </>
      )}

      <Dialog
        open={Boolean(selectedUserId)}
        onOpenChange={(open) => {
          if (!open) setSelectedUserId(null);
        }}
      >
        <DialogContent
          className="overflow-hidden rounded-3xl p-0 sm:max-w-2xl"
          closeButtonClassName="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60"
        >
          <div className="relative overflow-hidden border-b border-slate-800/40 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-emerald-500/25 blur-3xl"
            />
            <div className="relative flex items-start gap-4">
              {detailUser?.imageUrl ? (
                <Image
                  src={detailUser.imageUrl}
                  alt={detailUser.name}
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-2xl object-cover ring-2 ring-white/20"
                />
              ) : (
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold text-white ring-2 ring-white/20">
                  {detailUser?.name.charAt(0).toUpperCase() ?? "?"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-xl font-bold text-white">
                  {detailUser?.name ?? "User details"}
                </DialogTitle>
                <DialogDescription className="break-all text-lg text-slate-300">
                  {detailUser?.email ??
                    "Account lifecycle and activity information."}
                </DialogDescription>
                {detailUser && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[0.75rem] font-bold font-serif text-emerald-300">
                      {humanize(detailUser.role)}
                    </span>
                    <StatusBadge value={detailUser.status} className="-py-[0.1rem]" />
                    {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[0.75rem] font-semibold text-slate-300">
                      {detailUser.authProvider === "GOOGLE"
                        ? "Google"
                        : "Email & password"}
                    </span> */}
                  </div>
                )}
              </div>
            </div>
          </div>

          {userDetails.isPending ? (
            <UserDetailsSkeleton />
          ) : detailUser ? (
            <div className="max-h-[55vh] overflow-y-auto px-6 py-3 scrollbar-none">
              <section className="flex flex-col gap-3">
                <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300/80">
                  Account identity
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Full name" value={detailUser.name} />
                  <Field label="Email address" value={detailUser.email} />
                  <Field label="Role" value={humanize(detailUser.role)} />
                  <Field
                    label="Sign-in method"
                    value={
                      detailUser.authProvider === "GOOGLE"
                        ? "Google"
                        : "Email & password"
                    }
                  />
                  <Field
                    label="Email verification"
                    value={
                      detailUser.emailVerified ? "Verified" : "Not verified"
                    }
                  />
                  <Field label="User ID" value={detailUser.id} mono />
                </div>
              </section>

              <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />

              <section className="flex flex-col gap-3">
                <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300/80">
                  Account activity
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Joined"
                    value={formatDateTime(detailUser.createdAt)}
                  />
                  <Field
                    label="Last login"
                    value={formatDateTime(detailUser.lastLoginAt)}
                  />
                </div>
              </section>

              {hasDeletionInfo && (
                <>
                  <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />
                  <section className="flex flex-col gap-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                      Deletion & recovery
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {detailUser.deletionRequestedAt && (
                        <Field
                          label="Requested"
                          value={formatDateTime(detailUser.deletionRequestedAt)}
                        />
                      )}
                      {detailUser.deletionApprovedAt && (
                        <Field
                          label="Approved"
                          value={formatDateTime(detailUser.deletionApprovedAt)}
                        />
                      )}
                      {detailUser.deletedAt && (
                        <Field
                          label="Deleted"
                          value={formatDateTime(detailUser.deletedAt)}
                        />
                      )}
                      {detailUser.restoreDeadline && (
                        <Field
                          label="Restore deadline"
                          value={formatDateTime(detailUser.restoreDeadline)}
                        />
                      )}
                      {detailUser.restoredAt && (
                        <Field
                          label="Restored"
                          value={formatDateTime(detailUser.restoredAt)}
                        />
                      )}
                      {detailUser.purgeAfter && (
                        <Field
                          label="Purge after"
                          value={formatDateTime(detailUser.purgeAfter)}
                        />
                      )}
                      {detailUser.deletionRejectedAt && (
                        <Field
                          label="Rejected"
                          value={formatDateTime(detailUser.deletionRejectedAt)}
                        />
                      )}
                      {detailUser.deletionRejectionReason && (
                        <Field
                          label="Rejection reason"
                          value={detailUser.deletionRejectionReason}
                        />
                      )}
                    </div>
                    {detailUser.deletionRequestReason && (
                      <Field
                        label="Deletion reason"
                        value={detailUser.deletionRequestReason}
                      />
                    )}
                  </section>
                </>
              )}
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                Could not load user details.
              </p>
            </div>
          )}

          {detailUser && (
            <div className="flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setSelectedUserId(null)}
              >
                Close
              </Button>
              <div className="flex flex-col gap-2 sm:flex-row">
                {(detailUser.status === "ACTIVE" ||
                  detailUser.status === "BLOCKED") && (
                    <Button
                      type="button"
                      size="lg"
                      variant={
                        detailUser.status === "ACTIVE" ? "destructive" : "default"
                      }
                      onClick={() => {
                        setSelectedUserId(null);
                        setStatusTarget(detailUser);
                      }}
                    >
                      {detailUser.status === "ACTIVE"
                        ? "Block user"
                        : "Unblock user"}
                    </Button>
                  )}
                {detailUser.status === "DELETED" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setSelectedUserId(null);
                      setRestoreTarget(detailUser);
                    }}
                  >
                    Restore account
                  </Button>
                )}
                {detailUser.status === "PENDING_DELETION" && (
                  <Link
                    href="/admin/deletion-requests"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Review request
                  </Link>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {statusTarget?.status === "ACTIVE" ? "Block" : "Unblock"} user?
            </DialogTitle>
            <DialogDescription>
              {statusTarget?.status === "ACTIVE"
                ? "The user will be signed out and unable to log in."
                : "The user will be able to log in again."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-100 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
            <p className="text-[1rem] text-slate-600 dark:text-slate-300">Name: </p>
            <p className="text-[1.1rem]">{statusTarget?.name}</p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStatusTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={
                statusTarget?.status === "ACTIVE" ? "destructive" : "default"
              }
              disabled={updateStatus.isPending}
              onClick={handleStatusChange}
            >
              {updateStatus.isPending ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : statusTarget?.status === "ACTIVE" ? (
                "Block user"
              ) : (
                "Unblock user"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(restoreTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRestoreTarget(null);
            setRestoreReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore account</DialogTitle>
            <DialogDescription>
              Restore {restoreTarget?.name} only if the restore deadline has not
              passed.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Reason for restoring the account"
            value={restoreReason}
            onChange={(event) => setRestoreReason(event.target.value)}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRestoreTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={restoreAccount.isPending}
              onClick={handleRestore}
            >
              {restoreAccount.isPending ? (
                <>
                  <Spinner />
                  Restoring...
                </>
              ) : (
                "Restore account"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-100 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
      <span className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-300">
        {label}
      </span>
      <span
        className={
          mono
            ? "break-all font-mono text-xs font-medium text-slate-700 dark:text-slate-300"
            : "wrap-break-word text-[1.07rem] font-medium text-slate-900 dark:text-white"
        }
      >
        {value}
      </span>
    </div>
  );
}
