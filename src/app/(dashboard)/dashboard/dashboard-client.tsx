"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  GitPullRequest,
  PlusCircle,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  UserX,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { DashboardOverviewSkeleton } from "@/components/skeletons/dashboard-skeletons";
import { useDashboardOverview, useGetMe } from "@/hooks";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminChangeRequestSummary,
  DashboardIncidentCard,
  DeletionRequestItem,
} from "@/types";

interface StatProps {
  label: string;
  value: number;
  icon: typeof Shield;
  color?: "emerald" | "amber" | "rose" | "sky" | "indigo" | "slate";
}

const colorMap = {
  emerald: {
    bg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20",
    accent: "border-t-emerald-500",
  },
  amber: {
    bg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20",
    accent: "border-t-amber-500",
  },
  rose: {
    bg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/20",
    accent: "border-t-rose-500",
  },
  sky: {
    bg: "bg-sky-500/10 text-sky-600 dark:text-sky-400 ring-sky-500/20",
    accent: "border-t-sky-500",
  },
  indigo: {
    bg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ring-indigo-500/20",
    accent: "border-t-indigo-500",
  },
  slate: {
    bg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 ring-slate-500/20",
    accent: "border-t-slate-400",
  },
};

function StatCard({ label, value, icon: Icon, color = "emerald" }: StatProps) {
  const styles = colorMap[color];

  return (
    <div
      className={cn(
        "group flex flex-col justify-between rounded-2xl border border-t-4 border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900",
        styles.accent,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-110",
            styles.bg,
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </div>
      </div>
      <span className="text-2xl font-bold leading-none tracking-tight text-slate-950 dark:text-white">
        {value}
      </span>
    </div>
  );
}

function SectionCard({
  title,
  description,
  icon: Icon = Shield,
  action,
  children,
}: {
  title: string;
  description?: string;
  icon?: typeof Shield;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-5 dark:border-slate-800 dark:bg-slate-950/40 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900 dark:text-emerald-300 dark:ring-slate-700">
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-[1rem] leading-5 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && (
          <div className="shrink-0 self-start sm:self-auto">{action}</div>
        )}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function RecentIncidents({
  incidents,
  hrefPrefix,
}: {
  incidents: DashboardIncidentCard[];
  hrefPrefix?: string;
}) {
  if (incidents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-950/30">
        <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow dark:bg-slate-800">
          <Shield aria-hidden="true" className="size-5" />
        </div>
        <p className="text-[1rem] font-medium text-slate-700 dark:text-slate-300">
          No incidents reported yet
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          New reports will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {incidents.map((incident) => {
        const rowContent = (
          <>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="truncate font-semibold text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                {incident.title}
              </p>
              <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  {incident.area}
                </span>{" "}
                · {formatDate(incident.incidentDate)}
                {incident.reporter ? ` · by ${incident.reporter.name}` : ""}
              </p>
            </div>
            <div className="shrink-0 self-start sm:self-center">
              <StatusBadge value={incident.status} />
            </div>
          </>
        );
        const rowClassName =
          "group flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/60 p-4 transition-all hover:border-emerald-200 hover:bg-emerald-50/40 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/30 dark:hover:border-emerald-900 dark:hover:bg-emerald-950/20";

        return hrefPrefix ? (
          <Link
            key={incident.id}
            href={`${hrefPrefix}/${incident.id}`}
            className={cn(
              rowClassName,
              "hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:hover:bg-slate-800/60",
            )}
          >
            {rowContent}
          </Link>
        ) : (
          <div key={incident.id} className={rowClassName}>
            {rowContent}
          </div>
        );
      })}
    </div>
  );
}

function RecentDeletionRequests({
  requests,
}: {
  requests: DeletionRequestItem[];
}) {
  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-950/30">
        <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-white text-emerald-600 shadow dark:bg-slate-800 dark:text-emerald-400">
          <UserCheck aria-hidden="true" className="size-5" />
        </div>
        <p className="text-[1rem] font-medium text-slate-700 dark:text-slate-300">
          No pending deletion requests
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {requests.map((request) => (
        <div
          key={request.id}
          className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/30"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="truncate font-semibold text-slate-900 dark:text-white">
              {request.name}
            </p>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {request.email} · requested{" "}
              {formatDateTime(request.deletionRequestedAt)}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[12px] font-semibold text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-400">
            Pending
          </span>
        </div>
      ))}
    </div>
  );
}

function RecentChangeRequests({
  requests,
}: {
  requests: AdminChangeRequestSummary[];
}) {
  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-950/30">
        <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-white text-sky-600 shadow dark:bg-slate-800 dark:text-sky-400">
          <GitPullRequest aria-hidden="true" className="size-5" />
        </div>
        <p className="text-[1rem] font-medium text-slate-700 dark:text-slate-300">
          No pending change requests
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {requests.map((request) => (
        <div
          key={request.id}
          className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/30"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-semibold text-slate-900 dark:text-white">
              {request.requester.name}
            </p>
            <p className="line-clamp-2 text-sm leading-5 text-slate-500 dark:text-slate-400">
              {request.reason}
            </p>
          </div>
          <StatusBadge value={request.type} />
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { data: me } = useGetMe();
  const { data, isPending, isError } = useDashboardOverview();

  const user = me?.data;
  const overview = data?.data;

  if (isPending) {
    return <DashboardOverviewSkeleton />;
  }

  if (isError || !overview) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 text-center text-[1rem] text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-400">
        Could not load the dashboard overview. Please check your network and
        refresh.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8">
      <header className="grid gap-6 rounded-3xl border border-emerald-100 bg-linear-to-r from-emerald-50 via-white to-white p-6 shadow-sm dark:border-emerald-950/70 dark:from-emerald-950/35 dark:via-slate-900 dark:to-slate-900 sm:p-8 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">
              <Shield aria-hidden="true" className="size-4" />
              Dashboard overview
            </span>
            <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
              {overview.role.replace("_", " ")}
            </span>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Welcome back
              {user && (
                <span className="text-emerald-700 dark:text-emerald-400">
                  , {user.name}
                </span>
              )}
            </h1>
            <p className="max-w-2xl text-[1.05rem] leading-6 text-slate-600 dark:text-slate-300">
              Your overview of community reports and account activity. Stay
              informed and help keep your community safe.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/80 p-3 shadow backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70 sm:flex-row xl:flex-col">
          <Link
            href="/dashboard/incidents/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <PlusCircle aria-hidden="true" className="size-4" />
            <span>Report an incident</span>
          </Link>
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40"
          >
            <span>Manage profile</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>

      {overview.role === "USER" && (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="dashboard-stats" className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                  Your activity
                </p>
                <h2
                  id="dashboard-stats"
                  className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  At a glance
                </h2>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total reports"
                value={overview.incidents.total}
                icon={FileText}
                color="slate"
              />
              <StatCard
                label="Pending review"
                value={overview.incidents.pending}
                icon={Clock}
                color="amber"
              />
              <StatCard
                label="Approved"
                value={overview.incidents.approved}
                icon={CheckCircle2}
                color="emerald"
              />
              <StatCard
                label="Rejected"
                value={overview.incidents.rejected}
                icon={XCircle}
                color="rose"
              />
            </div>
          </section>

          <SectionCard
            title="Recently Approved Reports"
            description="Your latest reports verified and live on the public feed."
            icon={CheckCircle2}
            action={
              <Link
                href="/dashboard/incidents"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40"
              >
                <span>View all reports</span>
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            <RecentIncidents
              incidents={overview.recentIncidents}
              hrefPrefix="/incidents"
            />
          </SectionCard>
        </div>
      )}

      {overview.role === "ADMIN" && (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="dashboard-stats" className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Platform health
              </p>
              <h2
                id="dashboard-stats"
                className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                At a glance
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                label="Total Users"
                value={overview.users.total}
                icon={Users}
                color="indigo"
              />
              <StatCard
                label="Active Users"
                value={overview.users.active}
                icon={UserCheck}
                color="emerald"
              />
              <StatCard
                label="Blocked"
                value={overview.users.blocked}
                icon={UserX}
                color="rose"
              />
              <StatCard
                label="Pending Deletion"
                value={overview.users.pendingDeletion}
                icon={Trash2}
                color="amber"
              />
              <StatCard
                label="Deleted Users"
                value={overview.users.deleted}
                icon={UserX}
                color="slate"
              />
              <StatCard
                label="Incidents Queue"
                value={overview.incidents.total}
                icon={ShieldAlert}
                color="sky"
              />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard
              title="Pending Incidents Review"
              description="Reports requiring administrative verification before publishing."
              icon={ShieldAlert}
              action={
                <Link
                  href="/admin/incidents"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                >
                  <span>Review queue</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            >
              <RecentIncidents
                incidents={overview.recentPendingIncidents}
                hrefPrefix="/admin/incidents"
              />
            </SectionCard>

            <SectionCard
              title="Account Deletion Requests"
              description="User accounts awaiting deletion decision."
              icon={Trash2}
              action={
                <Link
                  href="/admin/deletion-requests"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/40"
                >
                  <span>Review requests</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            >
              <RecentDeletionRequests
                requests={overview.recentDeletionRequests}
              />
            </SectionCard>
          </div>
        </div>
      )}

      {overview.role === "SUPER_ADMIN" && (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="dashboard-stats" className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Platform health
              </p>
              <h2
                id="dashboard-stats"
                className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                At a glance
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Standard Users"
                value={overview.users.byRole.users}
                icon={Users}
                color="slate"
              />
              <StatCard
                label="Admin Accounts"
                value={overview.users.byRole.admins}
                icon={Shield}
                color="sky"
              />
              <StatCard
                label="Super Admins"
                value={overview.users.byRole.superAdmins}
                icon={AlertTriangle}
                color="indigo"
              />
              <StatCard
                label="Total Incidents"
                value={overview.incidents.total}
                icon={ShieldAlert}
                color="emerald"
              />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard
              title="Pending Incidents"
              description="Incident submissions requiring review."
              icon={ShieldAlert}
              action={
                <Link
                  href="/admin/incidents"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                >
                  <span>Review</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            >
              <RecentIncidents
                incidents={overview.recentPendingIncidents}
                hrefPrefix="/admin/incidents"
              />
            </SectionCard>

            <SectionCard
              title="Deletion Requests"
              description="Pending decisions on user account deletions."
              icon={Trash2}
              action={
                <Link
                  href="/admin/deletion-requests"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                >
                  <span>Review</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              }
            >
              <RecentDeletionRequests
                requests={overview.recentDeletionRequests}
              />
            </SectionCard>
          </div>

          <SectionCard
            title="Admin Change Requests"
            description="Administrative credential change requests requiring super admin sign-off."
            icon={GitPullRequest}
            action={
              <Link
                href="/super-admin"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
              >
                <span>Manage all</span>
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            }
          >
            <RecentChangeRequests requests={overview.recentChangeRequests} />
          </SectionCard>
        </div>
      )}
    </div>
  );
}
