"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Clock3,
  ExternalLink,
  FileText,
  ImageOff,
  MapPin,
  MessageSquareText,
  Navigation,
  Pencil,
  ShieldAlert,
  Trash2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { IncidentDetailSkeleton } from "@/components/skeletons/incident-skeletons";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useDeleteMyIncident, useMyIncident } from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { cn, getErrorMessage } from "@/lib/utils";

const statusAccents = {
  PENDING: {
    icon: "bg-amber-500/10 text-amber-600 ring-amber-500/20 dark:text-amber-400",
    helper: "Awaiting administrator review",
    StatusIcon: Clock3,
  },
  APPROVED: {
    icon: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400",
    helper: "Published to the community feed",
    StatusIcon: CheckCircle2,
  },
  REJECTED: {
    icon: "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-400",
    helper: "Not published to the community feed",
    StatusIcon: XCircle,
  },
} as const;

export default function MyIncidentDetailPage() {
  return (
    <Suspense fallback={<IncidentDetailSkeleton variant="dashboard" />}>
      <MyIncidentDetailContent />
    </Suspense>
  );
}

function MyIncidentDetailContent() {
  const params = useParams();
  const router = useRouter();
  const incidentId = typeof params.id === "string" ? params.id : null;
  const { data, isPending, isError } = useMyIncident(incidentId);
  const deleteIncident = useDeleteMyIncident();
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isPending) {
    return <IncidentDetailSkeleton variant="dashboard" />;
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
  const accent = statusAccents[incident.status] ?? statusAccents.PENDING;
  const StatusIcon = accent.StatusIcon;

  const handleDelete = () => {
    deleteIncident.mutate(incident.id, {
      onSuccess: () => {
        toast.add({
          title: "Report deleted",
          description: "Your incident report was removed.",
          type: "success",
        });
        router.push("/dashboard/incidents");
      },
      onError: (error) => {
        toast.add({
          title: "Delete failed",
          description: getErrorMessage(error),
          type: "error",
        });
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/incidents"
        className="inline-flex w-fit items-center gap-2 text-slate-700 transition-colors hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400"
      >
        <ArrowLeft className="size-4" />
        Back to my reports
      </Link>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%),linear-gradient(to_right,rgba(248,250,252,1),rgba(255,255,255,1))] p-5 dark:bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.18),transparent_30%),linear-gradient(to_right,rgba(15,23,42,0.9),rgba(15,23,42,0.75))] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              {humanize(incident.category)}
            </span>
            <StatusBadge value={incident.status} className="text-sm" />
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
              <StatusIcon className="size-4" />
              {accent.helper}
            </span>
          </div>

          <div className="mt-4">
            <h1 className="max-w-4xl text-2xl font-extrabold tracking-tight text-slate-900 capitalize dark:text-white sm:text-3xl">
              {incident.title}
            </h1>
            <div className="flex flex-wrap gap-5 text-lg text-slate-600 dark:text-slate-300 mt-3">
              <p className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-emerald-500" />
                <span>Area: {incident.area}</span>
              </p>
              <p className="inline-flex items-center gap-2">
                <CalendarDays className="size-4 text-emerald-500" />
                <span>Reported: {formatDate(incident.incidentDate)}</span>
              </p>
              <p className="inline-flex items-center gap-2">
                <Clock3 className="size-4 text-emerald-500" />
                <span>Submitted: {formatDateTime(incident.createdAt)}</span>
              </p>
            </div>
          </div>
        </div>

        {canEdit ? (
          <div className="flex flex-wrap items-center gap-3 px-5 py-4 sm:px-7 border-t border-slate-200/80 dark:border-slate-800">
            <Link
              href={`/dashboard/incidents/${incident.id}/edit`}
              className={buttonVariants({ size: "lg" })}
            >
              <Pencil className="size-4" />
              Edit report
            </Link>
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            {incident.imageUrl ? (
              <div className="bg-slate-100 dark:bg-slate-950">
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
              <div className="flex min-h-56 items-center justify-center bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.18),transparent_45%),linear-gradient(135deg,#0f172a,#020617)] p-8 text-slate-200">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                    <ImageOff className="size-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold tracking-wide text-white">
                      No image attached
                    </p>
                    <p className="text-sm text-slate-300">
                      This report was submitted without a photo.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <section className="rounded-3xl border border-slate-200/80 bg-white p-6.5 shadow dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Report description
                </h2>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Submitted {formatDateTime(incident.createdAt)}
                </p>
              </div>
              <div
                className={cn(
                  "hidden size-10 shrink-0 items-center justify-center rounded-xl ring-1 sm:flex",
                  accent.icon,
                )}
              >
                <FileText className="size-5" />
              </div>
            </div>
            <p className="whitespace-pre-wrap text-base leading-7 text-slate-700 dark:text-slate-300 sm:text-lg">
              {incident.description}
            </p>
          </section>

          {incident.reviewNote ? (
            <section className="rounded-3xl border border-slate-200/80 bg-white p-6.5 shadow dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <MessageSquareText className="size-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Reviewer note
                  </h2>
                  <p className="text-slate-600 dark:text-slate-300">
                    Feedback from the moderation team
                  </p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-base leading-7 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 sm:text-lg">
                {incident.reviewNote}
              </p>
            </section>
          ) : null}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white capitalize">
              Report information
            </h2>
            <dl className="mt-4 space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                  Status
                </dt>
                <dd className="mt-2">
                  <StatusBadge value={incident.status} />
                </dd>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                  Area
                </dt>
                <dd className="mt-2 flex items-center gap-2 text-[1.125rem] text-slate-900 dark:text-white">
                  <MapPin className="size-5 shrink-0 text-emerald-500" />
                  <span>{incident.area}</span>
                </dd>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                  Location
                </dt>
                <dd className="mt-2 flex items-center gap-2 text-[1.125rem] text-slate-900 dark:text-white">
                  <Navigation className="size-5 shrink-0 text-emerald-500" />
                  <span>{incident.location || "Not specified"}</span>
                </dd>
              </div>

              {incident.latitude != null && incident.longitude != null ? (
                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                    Coordinates
                  </dt>
                  <dd className="mt-2 flex items-center gap-2 text-[1.125rem] text-slate-900 dark:text-white">
                    <MapPin className="size-5 shrink-0 text-emerald-500" />
                    <span>
                      {incident.latitude}, {incident.longitude}
                    </span>
                  </dd>
                </div>
              ) : null}

              <div className="grid gap-4 border-t border-slate-200/80 pt-5 dark:border-slate-800 md:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                    Incident date
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-[1.125rem] text-slate-800 dark:text-slate-200">
                    <CalendarDays className="size-4 text-emerald-500" />
                    {formatDate(incident.incidentDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-700 dark:text-slate-300/85">
                    Last updated
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-[1.125rem] text-slate-800 dark:text-slate-200">
                    <Clock className="size-4 text-emerald-500" />
                    {formatDateTime(incident.updatedAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {canEdit ? (
            <section className="rounded-3xl border border-rose-200/70 bg-rose-50/60 p-6 shadow dark:border-rose-900/50 dark:bg-rose-950/20">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:text-rose-400">
                  <Trash2 className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-rose-900 dark:text-rose-200">
                    Danger zone
                  </h2>
                  <p className="text-[1.05rem] text-rose-800/80 dark:text-rose-100/70">
                    Permanently remove this pending report and its image.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setDeleteOpen(true)}
                  className="mt-4"
                >
                  <Trash2 className="size-4" />
                  Delete report
                </Button>
              </div>
            </section>
          ) : (
            <section
              className={cn(
                "rounded-3xl border p-6 shadow",
                incident.status === "APPROVED"
                  ? "border-emerald-200/70 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                  : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900",
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-xl ring-1",
                    accent.icon,
                  )}
                >
                  <StatusIcon className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    Review complete
                  </h2>
                  <p className="text-[1.05rem] text-slate-600 dark:text-slate-300">
                    {incident.status === "APPROVED"
                      ? "This report is live and can no longer be edited or deleted."
                      : "This report was reviewed and can no longer be edited or deleted."}
                  </p>
                </div>
              </div>
              {incident.status === "APPROVED" ? (
                <Link
                  href={`/incidents/${incident.id}`}
                  className={buttonVariants({
                    variant: "link",
                    size: "sm",
                    className: "mt-4 text-[1rem] text-slate-600 hover:text-emerald-600 dark:text-emerald-400",
                  })}
                >
                  <ExternalLink className="size-4" />
                  View public report
                </Link>
              ) : null}
            </section>
          )}
        </aside>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this report?</DialogTitle>
            <DialogDescription>
              This cannot be undone. The incident and its image will be removed
              permanently.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteIncident.isPending}
              onClick={handleDelete}
            >
              {deleteIncident.isPending ? (
                <>
                  <Spinner />
                  Deleting...
                </>
              ) : (
                "Delete permanently"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
