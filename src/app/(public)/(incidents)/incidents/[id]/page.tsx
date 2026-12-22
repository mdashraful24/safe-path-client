"use client";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Clock3,
  MapPin,
  Navigation,
  ShieldAlert,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import IncidentComments from "@/components/modules/comments/incident-comments";
import { IncidentDetailSkeleton } from "@/components/skeletons/incident-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { usePublicIncident } from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";

export default function IncidentDetailPage() {
  return (
    <Suspense fallback={<IncidentDetailSkeleton />}>
      <IncidentDetailContent />
    </Suspense>
  );
}

function IncidentDetailContent() {
  const params = useParams();
  const incidentId = typeof params.id === "string" ? params.id : null;
  const { data, isPending, isError } = usePublicIncident(incidentId);

  if (isPending) {
    return <IncidentDetailSkeleton />;
  }

  if (isError || !data?.data) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 rounded-3xl border border-dashed border-slate-300 bg-white p-10 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <ShieldAlert className="size-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Incident not found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This report may have been removed or is not published.
          </p>
        </div>
        <Link
          href="/incidents"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to incidents
        </Link>
      </div>
    );
  }

  const incident = data.data;

  return (
    <div className="mx-auto flex w-full flex-col gap-6">
      {/* <Link
        href="/incidents"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="size-4" />
        Back to incidents
      </Link> */}

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200/80 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%),linear-gradient(to_right,rgba(248,250,252,1),rgba(255,255,255,1))] px-5 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_30%),linear-gradient(to_right,rgba(15,23,42,0.9),rgba(15,23,42,0.75))] sm:px-7 sm:py-7">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                {humanize(incident.category)}
              </span>
              <StatusBadge value={incident.status} className="text-sm" />
            </div>

            <div className="space-y-4">
              <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 capitalize dark:text-white sm:text-4xl">
                {incident.title}
              </h1>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-slate-600 dark:text-slate-300">
                <p className="inline-flex items-center gap-2">
                  <MapPin className="size-4 text-emerald-500" />
                  <span>{incident.area}</span>
                </p>
                <p className="inline-flex items-center gap-2">
                  <CalendarDays className="size-4 text-emerald-500" />
                  <span>Reported {formatDate(incident.incidentDate)}</span>
                </p>
                <p className="inline-flex items-center gap-2">
                  <Clock3 className="size-4 text-emerald-500" />
                  <span>Published {formatDateTime(incident.createdAt)}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {incident.imageUrl ? (
              <div className="relative bg-slate-100 dark:bg-slate-950">
                <Image
                  src={incident.imageUrl}
                  alt={incident.title}
                  width={1200}
                  height={720}
                  className="max-h-136 w-full object-cover"
                  priority
                />
              </div>
            ) : (
              <div className="relative flex min-h-64 items-center justify-center bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.28),transparent_45%),linear-gradient(135deg,#0f172a,#020617)] p-8 text-slate-200">
                <div
                  className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] bg-size-[18px_18px]"
                  aria-hidden="true"
                />
                <div className="relative flex flex-col items-center gap-3 text-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                    <ShieldAlert className="size-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold tracking-wide text-white">
                      SafePath Community Report
                    </p>
                    <p className="text-sm text-slate-300">
                      No image was attached to this incident.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-2 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  What happened
                </h2>
                <p className="mt-1 text-[15px] text-slate-500 dark:text-slate-300">
                  Community-submitted report details
                </p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-lg leading-7 text-slate-700 dark:text-slate-300">
              {incident.description}
            </p>
          </section>

          <IncidentComments incidentId={incident.id} />
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Incident details
            </h2>
            <dl className="mt-5 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                  Area
                </dt>
                <dd className="mt-2 flex items-center gap-2 text-[1.1rem] text-slate-900 dark:text-white">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                  <span>{incident.area}</span>
                </dd>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                  Location
                </dt>
                <dd className="mt-2 flex items-center gap-2 text-[1.1rem] font-medium text-slate-900 dark:text-white">
                  <Navigation className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                  <span>{incident.location || "Not specified"}</span>
                </dd>
              </div>

              {incident.latitude != null && incident.longitude != null && (
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                    Coordinates
                  </dt>
                  <dd className="mt-2 flex items-center gap-2 text-[1.1rem] font-medium text-slate-900 dark:text-white">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                    {incident.latitude}, {incident.longitude}
                  </dd>
                </div>
              )}

              <div className="grid gap-5 border-t border-slate-200/80 pt-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300/85">
                    Reported
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-[1.1rem] text-slate-800 dark:text-slate-200">
                    <CalendarDays className="size-4 text-emerald-500" />
                    {formatDate(incident.incidentDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300/85">
                    Last updated
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-[1.1rem] text-slate-800 dark:text-slate-200">
                    <Clock className="size-4 text-emerald-500" />
                    {formatDateTime(incident.updatedAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <section className="rounded-3xl border border-emerald-200/70 bg-emerald-50/70 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <p className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">
              Seen something similar?
            </p>
            <p className="mt-2 text-[15px] leading-6 text-emerald-800/80 dark:text-emerald-100/70">
              Help keep the community informed by submitting your own verified
              report.
            </p>
            <Link
              href="/dashboard/incidents/new"
              className={buttonVariants({
                className: "mt-4 w-full rounded-full py-5 text-[1.1rem] font-semibold",
              })}
            >
              Report a similar incident
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
