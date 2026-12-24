"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  Info,
  MapPin,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import IncidentForm from "@/components/modules/incidents/incident-form";
import { IncidentFormSkeleton } from "@/components/skeletons/incident-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { useMyIncident } from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";

export default function EditIncidentPage() {
  return (
    <Suspense fallback={<IncidentFormSkeleton />}>
      <EditIncidentContent />
    </Suspense>
  );
}

function EditIncidentContent() {
  const params = useParams();
  const incidentId = typeof params.id === "string" ? params.id : null;
  const { data, isPending, isError } = useMyIncident(incidentId);

  if (isPending) {
    return <IncidentFormSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 rounded-3xl border border-dashed border-slate-300 bg-white p-10 shadow-xs dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <ShieldAlert className="size-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Report not found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This report does not exist or does not belong to you.
          </p>
        </div>
        <Link
          href="/dashboard/incidents"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to my reports
        </Link>
      </div>
    );
  }

  const incident = data.data;
  const canEdit = incident.status === "PENDING";
  const StatusIcon =
    incident.status === "APPROVED"
      ? CheckCircle2
      : incident.status === "REJECTED"
        ? XCircle
        : Clock3;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={`/dashboard/incidents/${incident.id}`}
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="size-4" />
        Back to report
      </Link>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200/80 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%),linear-gradient(to_right,rgba(248,250,252,1),rgba(255,255,255,1))] px-5 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_30%),linear-gradient(to_right,rgba(15,23,42,0.9),rgba(15,23,42,0.75))] sm:px-7 sm:py-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              Edit report
            </span>
            <StatusBadge value={incident.status} className="text-sm" />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <StatusIcon className="size-3.5" />
              {canEdit
                ? "Editable while pending review"
                : "Review already completed"}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Edit incident report
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Update your report while it is still awaiting review. Changes help
              moderators verify the details before publication.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-slate-600 dark:text-slate-300">
              <p className="inline-flex items-center gap-2 text-sm">
                <FileText className="size-4 text-emerald-500" />
                <span className="font-medium text-slate-900 dark:text-white">
                  {incident.title}
                </span>
              </p>
              <p className="inline-flex items-center gap-2 text-sm">
                <MapPin className="size-4 text-emerald-500" />
                <span>{incident.area}</span>
              </p>
              <p className="inline-flex items-center gap-2 text-sm">
                <CalendarDays className="size-4 text-emerald-500" />
                <span>{formatDate(incident.incidentDate)}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {canEdit ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <IncidentForm
            incident={incident}
            cancelHref={`/dashboard/incidents/${incident.id}`}
          />

          <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  <Info className="size-5" />
                </div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  Before you save
                </h2>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>
                    Keep the description accurate and based on what you
                    personally observed.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>
                    Avoid names, faces, or private details of uninvolved people.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>
                    Attach or replace supporting images up to 5 MB. Coordinates
                    are optional.
                  </span>
                </li>
              </ul>
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Current status
              </h2>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                    Review state
                  </dt>
                  <dd className="mt-2">
                    <StatusBadge value={incident.status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                    Category
                  </dt>
                  <dd className="mt-1.5 text-base font-medium text-slate-900 dark:text-white">
                    {humanize(incident.category)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                    Submitted
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <Clock3 className="size-4 text-emerald-500" />
                    {formatDateTime(incident.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                    Last updated
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <Clock3 className="size-4 text-emerald-500" />
                    {formatDateTime(incident.updatedAt)}
                  </dd>
                </div>
              </dl>
              <Link
                href={`/dashboard/incidents/${incident.id}`}
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "mt-5 w-full",
                })}
              >
                <ArrowLeft className="size-4" />
                Back to report
              </Link>
            </section>
          </aside>
        </div>
      ) : (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex max-w-2xl flex-col items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              <StatusIcon className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                This report can no longer be edited
              </h2>
              <p className="text-base leading-7 text-slate-600 dark:text-slate-300">
                {incident.status === "APPROVED"
                  ? "Your report has been approved and published to the community feed."
                  : "Your report has already been reviewed. Editing is only available while a report is pending."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/dashboard/incidents/${incident.id}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ArrowLeft className="size-4" />
                Back to report
              </Link>
              {incident.status === "APPROVED" ? (
                <Link
                  href={`/incidents/${incident.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <ExternalLink className="size-4" />
                  View public report
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
