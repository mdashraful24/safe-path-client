"use client";

import { KeyRound, Mail, Search } from "lucide-react";
import { useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { TableSkeleton } from "@/components/skeletons/admin-skeletons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  useAdmins,
  useApproveChangeRequest,
  useChangeRequests,
  useRejectChangeRequest,
  useUpdateUserRole,
} from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import type {
  AdminChangeRequestStatus,
  AdminChangeRequestSummary,
  AdminChangeRequestType,
  User,
  UserRole,
} from "@/types";

const PAGE_SIZE = 10;

const roleOptions: UserRole[] = ["USER", "ADMIN", "SUPER_ADMIN"];

const staffRoleOptions: Array<{
  value: "" | "ADMIN" | "SUPER_ADMIN";
  label: string;
}> = [
  { value: "", label: "All staff roles" },
  { value: "ADMIN", label: "Admins" },
  { value: "SUPER_ADMIN", label: "Super admins" },
];

const newRoleOptions: Array<{ value: UserRole; label: string }> =
  roleOptions.map((role) => ({ value: role, label: humanize(role) }));

const typeOptions: Array<{
  value: "" | AdminChangeRequestType;
  label: string;
}> = [
  { value: "", label: "All types" },
  { value: "EMAIL", label: "Email" },
  { value: "PASSWORD", label: "Password" },
];

const requestStatusOptions: Array<{
  value: "" | AdminChangeRequestStatus;
  label: string;
}> = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export default function SuperAdminPage() {
  const [adminPage, setAdminPage] = useState(1);
  const [adminSearch, setAdminSearch] = useState("");
  const [adminRole, setAdminRole] = useState<"" | "ADMIN" | "SUPER_ADMIN">("");
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<UserRole>("ADMIN");

  const [requestPage, setRequestPage] = useState(1);
  const [requestSearch, setRequestSearch] = useState("");
  const [requestType, setRequestType] = useState<"" | AdminChangeRequestType>(
    "",
  );
  const [requestStatus, setRequestStatus] = useState<
    "" | AdminChangeRequestStatus
  >("PENDING");
  const [approveTarget, setApproveTarget] =
    useState<AdminChangeRequestSummary | null>(null);
  const [rejectTarget, setRejectTarget] =
    useState<AdminChangeRequestSummary | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const admins = useAdmins({
    page: adminPage,
    limit: PAGE_SIZE,
    searchTerm: adminSearch || undefined,
    role: adminRole || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const requests = useChangeRequests({
    page: requestPage,
    limit: PAGE_SIZE,
    searchTerm: requestSearch || undefined,
    type: requestType || undefined,
    status: requestStatus || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const updateRole = useUpdateUserRole();
  const approveRequest = useApproveChangeRequest();
  const rejectRequest = useRejectChangeRequest();

  const adminList = admins.data?.data ?? [];
  const adminMeta = admins.data?.meta;
  const requestList = requests.data?.data ?? [];
  const requestMeta = requests.data?.meta;

  const openRoleDialog = (user: User) => {
    setRoleTarget(user);
    setNewRole(user.role);
  };

  const handleRoleUpdate = () => {
    if (!roleTarget) return;

    updateRole.mutate(
      { userId: roleTarget.id, payload: { role: newRole } },
      {
        onSuccess: () => {
          toast.add({
            title: "Role updated",
            description: `${roleTarget.name} is now ${humanize(newRole)}.`,
            type: "success",
          });
          setRoleTarget(null);
        },
        onError: (error) => {
          toast.add({
            title: "Role update failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleApprove = () => {
    if (!approveTarget) return;

    approveRequest.mutate(approveTarget.id, {
      onSuccess: (response) => {
        toast.add({
          title: "Change approved",
          description: response.data?.emailVerificationRequired
            ? "The admin must verify the new email before it becomes active."
            : "The requested change was applied.",
          type: "success",
        });
        setApproveTarget(null);
      },
      onError: (error) => {
        toast.add({
          title: "Approval failed",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  const handleReject = () => {
    if (!rejectTarget) return;

    if (rejectReason.trim().length < 5) {
      toast.add({
        title: "Reason required",
        description: "Please enter at least 5 characters.",
        type: "error",
      });
      return;
    }

    rejectRequest.mutate(
      {
        requestId: rejectTarget.id,
        payload: { reason: rejectReason.trim() },
      },
      {
        onSuccess: () => {
          toast.add({
            title: "Change rejected",
            description: "The admin has been notified.",
            type: "success",
          });
          setRejectTarget(null);
          setRejectReason("");
        },
        onError: (error) => {
          toast.add({
            title: "Rejection failed",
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
        <h1 className="text-2xl font-bold tracking-tight">Super admin</h1>
        <p className="pt-1 text-[1.125rem] text-slate-600 dark:text-slate-300">
          Manage admin roles and review credential change requests.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
            Staff accounts
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Promote or demote staff accounts. At least one super admin must
            remain.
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
              value={adminSearch}
              className="pl-11"
              onChange={(event) => {
                setAdminSearch(event.target.value);
                setAdminPage(1);
              }}
            />
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <SelectField
              aria-label="Filter by role"
              className="w-full sm:w-64 text-[1.1rem]"
              options={staffRoleOptions}
              value={adminRole}
              onValueChange={(value) => {
                setAdminRole(value);
                setAdminPage(1);
              }}
            />
          </div>
        </div>

        {admins.isPending ? (
          <TableSkeleton
            columns={6}
            rows={5}
            label="Loading staff accounts"
          />
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
                      Created
                    </TableHead>
                    <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adminList.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={6}
                        className="h-32 px-5 text-center text-lg text-slate-600 dark:text-slate-300"
                      >
                        No staff accounts found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    adminList.map((admin) => (
                      <TableRow
                        key={admin.id}
                        className="border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40 text-[1.05rem]"
                      >
                        <TableCell className="px-5 py-2">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
                              {admin.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {admin.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-2 text-slate-600 dark:text-slate-300">
                          {admin.email}
                        </TableCell>
                        <TableCell className="px-5 py-2">
                          <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {humanize(admin.role)}
                          </span>
                        </TableCell>
                        <TableCell className="px-5 py-2">
                          <StatusBadge value={admin.status} />
                        </TableCell>
                        <TableCell className="px-5 py-2 text-slate-700 dark:text-slate-300">
                          {formatDate(admin.createdAt)}
                        </TableCell>
                        <TableCell className="px-5 py-2 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            className="font-semibold"
                            onClick={() => openRoleDialog(admin)}
                          >
                            Change Role
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              {adminMeta && (
                <TablePagination
                  page={adminPage}
                  totalPages={adminMeta.totalPages}
                  handlePageChange={setAdminPage}
                />
              )}
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Change requests
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Approve or reject email and password changes submitted by admins.
          </p>
        </div>

        <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 shadow">
          <div className="relative w-full">
            <Search
              aria-hidden="true"
              className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-600 dark:text-slate-300"
            />
            <Input
              placeholder="Search requester"
              value={requestSearch}
              className="pl-11"
              onChange={(event) => {
                setRequestSearch(event.target.value);
                setRequestPage(1);
              }}
            />
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <SelectField
              aria-label="Filter by request type"
              className="w-full sm:w-52 text-[1.1rem]"
              options={typeOptions}
              value={requestType}
              onValueChange={(value) => {
                setRequestType(value);
                setRequestPage(1);
              }}
            />
            <SelectField
              aria-label="Filter by request status"
              className="w-full sm:w-52 text-[1.1rem]"
              options={requestStatusOptions}
              value={requestStatus}
              onValueChange={(value) => {
                setRequestStatus(value);
                setRequestPage(1);
              }}
            />
          </div>
        </div>

        {requests.isPending ? (
          <TableSkeleton
            columns={8}
            rows={5}
            label="Loading change requests"
          />
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Table className="min-w-275">
                <TableHeader className="bg-slate-50/80 dark:bg-slate-950/40">
                  <TableRow className="border-slate-200 hover:bg-transparent dark:border-slate-800">
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Admin
                    </TableHead>
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Type
                    </TableHead>
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Requested change
                    </TableHead>
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Reason
                    </TableHead>
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Status
                    </TableHead>
                    <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Created
                    </TableHead>
                    <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Approve
                    </TableHead>
                    <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Reject
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requestList.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell
                        colSpan={8}
                        className="h-32 px-5 text-center text-lg text-slate-600 dark:text-slate-300"
                      >
                        No change requests found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    requestList.map((request) => (
                      <TableRow
                        key={request.id}
                        className="border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40 text-[1.05rem]"
                      >
                        <TableCell className="px-5 py-2">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
                              {request.requester.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {request.requester.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-5 py-2">
                          <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {humanize(request.type)}
                          </span>
                        </TableCell>
                        <TableCell className="px-5 py-2 text-slate-700 dark:text-slate-300">
                          {request.type === "EMAIL"
                            ? request.requestedEmail || "—"
                            : "New password"}
                        </TableCell>
                        <TableCell
                          className="max-w-56 truncate px-5 py-2 text-slate-700 dark:text-slate-300"
                          title={request.reason}
                        >
                          {request.reason}
                        </TableCell>
                        <TableCell className="px-5 py-2">
                          <StatusBadge value={request.status} />
                        </TableCell>
                        <TableCell className="px-5 py-2 text-slate-700 dark:text-slate-300">
                          {formatDateTime(request.createdAt)}
                        </TableCell>
                        {request.status === "PENDING" ? (
                          <>
                            <TableCell className="px-5 py-2 text-right">
                              <Button
                                type="button"
                                size="lg"
                                className="font-semibold"
                                onClick={() => setApproveTarget(request)}
                              >
                                Approve
                              </Button>
                            </TableCell>
                            <TableCell className="px-5 py-2 text-right">
                              <Button
                                type="button"
                                variant="destructive"
                                size="lg"
                                className="font-semibold"
                                onClick={() => setRejectTarget(request)}
                              >
                                Reject
                              </Button>
                            </TableCell>
                          </>
                        ) : (
                          <TableCell
                            colSpan={2}
                            className="px-5 py-2 text-right text-sm text-muted-foreground"
                          >
                            Resolved
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              {requestMeta && (
                <TablePagination
                  page={requestPage}
                  totalPages={requestMeta.totalPages}
                  handlePageChange={setRequestPage}
                />
              )}
            </div>
          </>
        )}
      </section>

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => {
          if (!open) setRoleTarget(null);
        }}
      >
        <DialogContent
          className="overflow-hidden rounded-3xl p-0 sm:max-w-xl"
          closeButtonClassName="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60"
        >
          <div className="relative overflow-hidden border-b border-slate-800/40 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-emerald-500/25 blur-3xl"
            />
            <div className="relative flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold text-white ring-2 ring-white/20">
                {(roleTarget?.name ?? "?").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-xl font-bold text-white">
                  Change role
                </DialogTitle>
                <DialogDescription className="mt-0.5 break-all text-lg text-slate-300">
                  {roleTarget?.name ?? "Staff account"}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[0.75rem] font-bold font-serif text-emerald-300">
                    {humanize(roleTarget?.role ?? "ADMIN")}
                  </span>
                  {roleTarget && (
                    <StatusBadge
                      value={roleTarget.status}
                      className="-py-[0.1rem]"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-h-[55vh] overflow-y-auto px-6 py-3 scrollbar-none">
            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300/80">
                Staff account
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Full name" value={roleTarget?.name ?? "—"} />
                <Field label="Email address" value={roleTarget?.email ?? "—"} />
                <Field
                  label="Current role"
                  value={humanize(roleTarget?.role ?? "ADMIN")}
                />
                <Field
                  label="Account status"
                  value={humanize(roleTarget?.status ?? "ACTIVE")}
                />
              </div>
              {/* <Field label="User ID" value={roleTarget?.id ?? "—"} mono /> */}
            </section>

            <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />

            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300/80">
                Access level
              </h3>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="staff-role"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                >
                  New role
                </label>
                <SelectField
                  id="staff-role"
                  aria-label="New role"
                  options={newRoleOptions}
                  value={newRole}
                  onValueChange={(value) => setNewRole(value)}
                />
              </div>
              <p className="text-[1rem] text-slate-600 dark:text-slate-300">
                Access changes take effect immediately. At least one super admin
                must remain.
              </p>
            </section>
          </div>

          <div className="flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setRoleTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={updateRole.isPending}
              onClick={handleRoleUpdate}
            >
              {updateRole.isPending ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : (
                "Update role"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
      >
        <DialogContent
          className="overflow-hidden rounded-3xl p-0 sm:max-w-xl"
          closeButtonClassName="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60"
        >
          <div className="relative overflow-hidden border-b border-slate-800/40 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-emerald-500/25 blur-3xl"
            />
            <div className="relative flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white ring-2 ring-white/20">
                {approveTarget?.type === "EMAIL" ? (
                  <Mail className="size-7" />
                ) : (
                  <KeyRound className="size-7" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-xl font-bold text-white">
                  Approve change request?
                </DialogTitle>
                <DialogDescription className="mt-0.5 break-all text-lg text-slate-300">
                  {approveTarget?.requester.name ?? "Admin"}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[0.75rem] font-bold font-serif text-emerald-300">
                    {humanize(approveTarget?.type ?? "EMAIL")}
                  </span>
                  {approveTarget && (
                    <StatusBadge
                      value={approveTarget.status}
                      className="-py-[0.1rem]"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-h-[55vh] overflow-y-auto px-6 py-3 scrollbar-none">
            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300/80">
                Request details
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Admin"
                  value={approveTarget?.requester.name ?? "—"}
                />
                <Field
                  label="Requester email"
                  value={approveTarget?.requester.email ?? "—"}
                />
                <Field
                  label="Request type"
                  value={humanize(approveTarget?.type ?? "EMAIL")}
                />
                <Field
                  label="Requested change"
                  value={
                    approveTarget?.type === "EMAIL"
                      ? approveTarget.requestedEmail || "—"
                      : "New password"
                  }
                />
              </div>
              <Field
                label="Reason from admin"
                value={approveTarget?.reason ?? "—"}
                preWrap
              />
              <Field
                label="Created"
                value={formatDateTime(approveTarget?.createdAt)}
              />
              <Field label="Request ID" value={approveTarget?.id ?? "—"} mono />
            </section>

            <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />

            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300/80">
                After approval
              </h3>
              <Field
                label="Effect"
                value={
                  approveTarget?.type === "EMAIL"
                    ? "The admin must verify the new email before the change takes effect."
                    : "The admin's password will be changed immediately."
                }
                preWrap
              />
            </section>
          </div>

          <div className="flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setApproveTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={approveRequest.isPending}
              onClick={handleApprove}
            >
              {approveRequest.isPending ? (
                <>
                  <Spinner />
                  Approving...
                </>
              ) : (
                "Approve request"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectReason("");
          }
        }}
      >
        <DialogContent
          className="overflow-hidden rounded-3xl p-0 sm:max-w-xl"
          closeButtonClassName="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60"
        >
          <div className="relative overflow-hidden border-b border-slate-800/40 bg-linear-to-br from-slate-950 via-slate-900 to-rose-950 px-6 py-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-rose-500/25 blur-3xl"
            />
            <div className="relative flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white ring-2 ring-white/20">
                {rejectTarget?.type === "EMAIL" ? (
                  <Mail className="size-7" />
                ) : (
                  <KeyRound className="size-7" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-xl font-bold text-white">
                  Reject change request
                </DialogTitle>
                <DialogDescription className="mt-0.5 break-all text-lg text-slate-300">
                  {rejectTarget?.requester.name ?? "Admin"}
                </DialogDescription>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/20 bg-rose-400/10 px-2.5 py-0.5 text-[0.75rem] font-bold font-serif text-rose-200">
                    {humanize(rejectTarget?.type ?? "EMAIL")}
                  </span>
                  {rejectTarget && (
                    <StatusBadge
                      value={rejectTarget.status}
                      className="-py-[0.1rem]"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-h-[55vh] overflow-y-auto px-6 py-3 scrollbar-none">
            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300/80">
                Request details
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Admin"
                  value={rejectTarget?.requester.name ?? "—"}
                />
                <Field
                  label="Requester email"
                  value={rejectTarget?.requester.email ?? "—"}
                />
                <Field
                  label="Request type"
                  value={humanize(rejectTarget?.type ?? "EMAIL")}
                />
                <Field
                  label="Requested change"
                  value={
                    rejectTarget?.type === "EMAIL"
                      ? rejectTarget.requestedEmail || "—"
                      : "New password"
                  }
                />
              </div>
              <Field
                label="Reason from admin"
                value={rejectTarget?.reason ?? "—"}
                preWrap
              />
              <Field
                label="Created"
                value={formatDateTime(rejectTarget?.createdAt)}
              />
              <Field label="Request ID" value={rejectTarget?.id ?? "—"} mono />
            </section>

            <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />

            <section className="flex flex-col gap-3">
              <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-300/80">
                Rejection reason
              </h3>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="reject-reason"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300"
                >
                  Message to admin
                </label>
                <Textarea
                  id="reject-reason"
                  placeholder="Explain why this request is being rejected"
                  value={rejectReason}
                  className="min-h-28"
                  onChange={(event) => setRejectReason(event.target.value)}
                />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                The admin will receive your reason by email.
              </p>
            </section>
          </div>

          <div className="flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setRejectTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="lg"
              disabled={rejectRequest.isPending}
              onClick={handleReject}
            >
              {rejectRequest.isPending ? (
                <>
                  <Spinner />
                  Rejecting...
                </>
              ) : (
                "Reject request"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  value,
  mono = false,
  preWrap = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  preWrap?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
      <span className="text-[0.71rem] font-semibold uppercase tracking-wide text-slate-600/80 dark:text-slate-300/80">
        {label}
      </span>
      <span
        className={
          mono
            ? "break-all font-mono text-sm font-medium text-slate-700 dark:text-slate-300"
            : `wrap-break-word text-[1.05rem] font-medium text-slate-900 dark:text-white${
                preWrap ? " whitespace-pre-wrap" : ""
              }`
        }
      >
        {value}
      </span>
    </div>
  );
}
