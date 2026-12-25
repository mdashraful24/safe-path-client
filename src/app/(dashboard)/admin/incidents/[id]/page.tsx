"use client";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  MessageSquareText,
  Navigation,
  Pencil,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { AdminIncidentDetailSkeleton } from "@/components/skeletons/admin-skeletons";
import { CommentsSkeleton } from "@/components/skeletons/incident-skeletons";
import { Button, buttonVariants } from "@/components/ui/button";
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
import SelectField from "@/components/ui/select-field";
import { Spinner } from "@/components/ui/spinner";
import TablePagination from "@/components/ui/table-pagination";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  useAdminIncident,
  useDeleteAdminIncident,
  useDeleteIncidentComment,
  useIncidentComments,
  useReviewIncident,
  useUpdateAdminIncident,
} from "@/hooks";
import { formatDate, formatDateTime, humanize } from "@/lib/format";
import { cn, getErrorMessage } from "@/lib/utils";
import type {
  AdminIncident,
  AdminIncidentDetail,
  IncidentCategory,
  IncidentComment,
  IncidentHistoryItem,
  IncidentStatus,
  UpdateIncidentPayload,
} from "@/types";
import { reviewIncidentSchema, updateIncidentSchema } from "@/validation";

const categoryOptions: Array<{ value: IncidentCategory; label: string }> = (
  [
    "HARASSMENT",
    "THEFT",
    "SUSPICIOUS_ACTIVITY",
    "UNSAFE_AREA",
    "OTHER",
  ] as IncidentCategory[]
).map((category) => ({
  value: category,
  label: humanize(category),
}));

const statusStyles = {
  PENDING: {
    dot: "bg-amber-500",
    text: "text-amber-800 dark:text-amber-300",
    ring: "border-amber-300/80 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-950/30",
    Icon: Clock3,
  },
  APPROVED: {
    dot: "bg-emerald-500",
    text: "text-emerald-800 dark:text-emerald-300",
    ring: "border-emerald-300/80 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-950/30",
    Icon: CheckCircle2,
  },
  REJECTED: {
    dot: "bg-rose-500",
    text: "text-rose-800 dark:text-rose-300",
    ring: "border-rose-300/80 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-950/30",
    Icon: XCircle,
  },
} as const;

const inputClassName =
  "h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-700 transition-all placeholder:text-slate-500 focus:outline-none focus:ring-0 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:placeholder:text-slate-400";

const textareaClassName =
  "min-h-36 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-6 text-slate-700 transition-all placeholder:text-[1.05rem] placeholder:text-slate-500 focus:outline-none focus:ring-0 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:placeholder:text-slate-400";

const labelClassName =
  "text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type TabId = "review" | "edit" | "comments";

export default function AdminIncidentDetailPage() {
  return (
    <Suspense fallback={<AdminIncidentDetailSkeleton />}>
      <AdminIncidentDetailContent />
    </Suspense>
  );
}

function AdminIncidentDetailContent() {
  const params = useParams();
  const incidentId = typeof params.id === "string" ? params.id : null;
  const { data, isPending, isError } = useAdminIncident(incidentId);
  const [selectedTab, setSelectedTab] = useState<TabId | null>(null);
  const incident = data?.data;

  if (isPending) {
    return <AdminIncidentDetailSkeleton />;
  }

  if (isError || !incident) {
    return (
      <div className="border-x border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-background">
        <div className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-6 py-16">
          <span className="flex size-11 items-center justify-center border border-rose-300 text-rose-600 dark:border-rose-800 dark:text-rose-400">
            <FileText className="size-5" />
          </span>
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-slate-400">
              Case unavailable
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-slate-900 dark:text-white">
              This case file could not be opened.
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              The incident does not exist or could not be loaded.
            </p>
          </div>
          <Link
            href="/admin/incidents"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <ArrowLeft className="size-4" />
            Back to incidents
          </Link>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string; icon: typeof Pencil }> = [];
  if (incident.status === "PENDING") {
    tabs.push({ id: "review", label: "Review decision", icon: CheckCircle2 });
  }
  tabs.push({ id: "edit", label: "Edit record", icon: Pencil });
  if (incident.status === "APPROVED") {
    tabs.push({ id: "comments", label: "Comments", icon: MessageSquareText });
  }
  const activeTab = tabs.some((tab) => tab.id === selectedTab)
    ? (selectedTab as TabId)
    : tabs[0].id;

  return (
    <div className="rounded-xl border overflow-hidden shadow bg-white dark:border-slate-800 dark:bg-background">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-950 sm:px-8">
        <Link
          href="/admin/incidents"
          className="group inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-slate-500 transition-colors hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          Incident queue
        </Link>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-slate-600 dark:text-slate-400">
            Case / {incident.id.slice(0, 8).toUpperCase()}
          </span>
          <StatusStamp status={incident.status} />
        </div>
      </div>

      <header className="border-b border-slate-200 bg-stone-50/80 px-5 py-8 dark:border-slate-800 dark:bg-slate-900/40 sm:px-8 sm:py-10">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="border-l-[3px] border-emerald-500 pl-5 sm:pl-6">
            <div className="flex flex-wrap items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              <FileText className="size-3.5" />
              <span>Field report</span>
              <span className="text-slate-600 dark:text-slate-300">/</span>
              <span>{humanize(incident.category)}</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {incident.title}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300/80">
              <span className="inline-flex items-center gap-1.5">
                <User className="size-3.5" />
                Reported by{" "}
                <strong className="font-semibold text-slate-900 dark:text-slate-200">
                  {incident.reporter.name}
                </strong>
              </span>
              <span className="text-slate-600 dark:text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                {formatDate(incident.incidentDate)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-4 text-xs lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 dark:border-slate-800">
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Logged
              </p>
              <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200">
                {formatDateTime(incident.createdAt)}
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Last edit
              </p>
              <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200">
                {formatDateTime(incident.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <section className="border-b border-slate-200 px-5 py-7 sm:px-8 dark:border-slate-800">
            <DossierLabel number="01" title="Statement & evidence" />
            <p className="mt-5 max-w-3xl whitespace-pre-wrap font-serif text-[1.08rem] leading-relaxed text-slate-700 dark:text-slate-200">
              {incident.description}
            </p>
            {incident.imageUrl && (
              <figure className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                <Image
                  src={incident.imageUrl}
                  alt={incident.title}
                  width={800}
                  height={420}
                  className="max-h-120 w-full object-cover"
                />
                <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span>Attached evidence</span>
                  <span>{humanize(incident.category)}</span>
                </figcaption>
              </figure>
            )}
          </section>

          <section>
            <div
              role="tablist"
              aria-label="Case actions"
              className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 scrollbar-none"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`case-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`case-panel-${tab.id}`}
                    onClick={() => setSelectedTab(tab.id)}
                    className={cn(
                      "relative inline-flex shrink-0 items-center gap-2 px-5 py-3 text-sm font-semibold transition-colors sm:px-8",
                      active
                        ? "text-emerald-700 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-emerald-500 dark:text-emerald-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100",
                    )}
                  >
                    <Icon className="size-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div
              id={`case-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`case-tab-${activeTab}`}
              className="px-5 py-7 sm:px-8"
            >
              {activeTab === "review" && <ReviewPanel incident={incident} />}
              {activeTab === "edit" && <EditPanel incident={incident} />}
              {activeTab === "comments" && (
                <CommentsPanel incident={incident} />
              )}
            </div>
          </section>
        </div>

        <aside className="border-t border-slate-200 bg-stone-50/60 dark:border-slate-800 dark:bg-slate-950/50 lg:border-t-0 lg:border-l">
          <div className="border-b border-slate-200 px-5 py-6 dark:border-slate-800">
            <DossierLabel number="A" title="Location log" />
            <dl className="mt-4">
              <LedgerField label="Area" value={incident.area} icon={MapPin} />
              <LedgerField
                label="Location"
                value={incident.location || "Not specified"}
              />
              <LedgerField
                label="Coordinates"
                value={
                  incident.latitude != null && incident.longitude != null
                    ? `${incident.latitude}, ${incident.longitude}`
                    : "Not specified"
                }
                icon={Navigation}
                mono
              />
              <LedgerField
                label="Reporter email"
                value={incident.reporter.email || "Not available"}
                mono
              />
            </dl>
          </div>

          <div className="border-b border-slate-200 px-5 py-6 dark:border-slate-800">
            <DossierLabel number="B" title="Review outcome" />
            <dl className="mt-4">
              <LedgerField
                label="Reviewed by"
                value={incident.reviewedBy?.name || "Not reviewed"}
              />
              <LedgerField
                label="Reviewed at"
                value={formatDateTime(incident.reviewedAt)}
                mono
              />
              <LedgerField
                label="Review note"
                value={incident.reviewNote || "No note recorded"}
              />
            </dl>
          </div>

          <div className="border-b border-slate-200 px-5 py-6 dark:border-slate-800">
            <DossierLabel number="C" title="Audit trail" />
            {incident.history.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                No status changes recorded yet.
              </p>
            ) : (
              <ol className="mt-5 border-l border-slate-300 pl-4 dark:border-slate-700">
                {incident.history.map((entry) => (
                  <HistoryEntry key={entry.id} entry={entry} />
                ))}
              </ol>
            )}
          </div>

          <DeleteIncidentSection incident={incident} />
        </aside>
      </div>
    </div>
  );
}

function StatusStamp({ status }: { status: IncidentStatus }) {
  const style = statusStyles[status] ?? statusStyles.PENDING;
  const Icon = style.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border rounded-sm px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em]",
        style.ring,
        style.text,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      <Icon className="size-3" />
      {humanize(status)}
    </span>
  );
}

function DossierLabel({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center border border-slate-300 rounded-md font-mono text-[0.68rem] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
        {number}
      </span>
      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">
        {title}
      </h2>
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

function LedgerField({
  label,
  value,
  icon: Icon,
  mono = false,
}: {
  label: string;
  value: string;
  icon?: typeof MapPin;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-dashed border-slate-200 py-3 first:pt-0 last:border-0 last:pb-0 dark:border-slate-800">
      <dt className="flex items-center gap-1.5 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-500/85 dark:text-slate-400">
        {Icon && <Icon className="size-3" />}
        {label}
      </dt>
      <dd
        className={cn(
          "wrap-break-word text-lg text-slate-800 dark:text-slate-200",
          mono && "text-[1rem] font-mono",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function HistoryEntry({ entry }: { entry: IncidentHistoryItem }) {
  return (
    <li className="relative pb-5 last:pb-0">
      <span className="absolute -left-5.25 top-1 size-2.5 border-2 border-stone-50 bg-emerald-500 dark:border-slate-950" />
      <p className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-slate-600/85 dark:text-slate-300/80">
        {formatDateTime(entry.createdAt)}
      </p>
      <p className="mt-1 text-[1.05rem] font-medium text-slate-900 dark:text-slate-100">
        {entry.previousStatus
          ? `${humanize(entry.previousStatus)} → ${humanize(entry.newStatus)}`
          : humanize(entry.newStatus)}
      </p>
      <p className="text-sm text-slate-600/85 dark:text-slate-300/80">
        by {entry.changedBy.name}
      </p>
      {entry.note && (
        <p className="mt-2 border-l-2 border-slate-200 pl-2.5 text-[0.8rem] text-slate-700 dark:border-slate-700 dark:text-slate-300">
          {entry.note}
        </p>
      )}
    </li>
  );
}

function ReviewPanel({ incident }: { incident: AdminIncidentDetail }) {
  const [note, setNote] = useState("");
  const reviewIncident = useReviewIncident();

  const handleReview = (status: "APPROVED" | "REJECTED") => {
    const result = reviewIncidentSchema.safeParse({
      status,
      note: note.trim() || undefined,
    });

    if (!result.success) {
      toast.add({
        title: "Check your note",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    reviewIncident.mutate(
      { incidentId: incident.id, payload: result.data },
      {
        onSuccess: () => {
          setNote("");
          toast.add({
            title:
              status === "APPROVED" ? "Incident approved" : "Incident rejected",
            description:
              status === "APPROVED"
                ? "The incident is now publicly visible."
                : "The reporter will see your review note.",
            type: "success",
          });
        },
        onError: (error) => {
          toast.add({
            title: "Review failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  return (
    <div>
      <DossierLabel number="02" title="Review decision" />
      <p className="mt-4 text-[1.05rem] text-slate-600 dark:text-slate-300/80">
        Approve to publish this report to the community feed, or reject it with
        a note for the reporter.
      </p>
      <label htmlFor="review-note" className={cn(labelClassName, "mt-5 block")}>
        Review note
      </label>
      <Textarea
        id="review-note"
        placeholder="Explain your decision (required to reject)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className={cn(textareaClassName, "mt-2 min-h-28 text-[1.05rem] resize-y")}
      />
      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="destructive"
          disabled={reviewIncident.isPending}
          onClick={() => handleReview("REJECTED")}
          className="rounded-md border border-rose-300/70 p-4 dark:border-rose-800/70"
        >
          <XCircle className="size-4" />
          Reject report
        </Button>
        <Button
          type="button"
          disabled={reviewIncident.isPending}
          onClick={() => handleReview("APPROVED")}
          className="rounded-md p-4 font-semibold"
        >
          {reviewIncident.isPending ? (
            <Spinner />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          Approve & publish
        </Button>
      </div>
    </div>
  );
}

function EditPanel({ incident }: { incident: AdminIncidentDetail }) {
  const [title, setTitle] = useState(incident.title);
  const [description, setDescription] = useState(incident.description);
  const [category, setCategory] = useState<IncidentCategory>(incident.category);
  const [area, setArea] = useState(incident.area);
  const [location, setLocation] = useState(incident.location ?? "");
  const [incidentDate, setIncidentDate] = useState(
    incident.incidentDate.slice(0, 10),
  );
  const [image, setImage] = useState<File | undefined>();

  const updateIncident = useUpdateAdminIncident();

  const handleImageChange = (file: File | undefined) => {
    if (!file) {
      setImage(undefined);
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.add({
        title: "Invalid file",
        description: "Please choose an image file.",
        type: "error",
      });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.add({
        title: "Image too large",
        description: "The image must be 5 MB or smaller.",
        type: "error",
      });
      return;
    }

    setImage(file);
  };

  const handleUpdate = () => {
    const payload: UpdateIncidentPayload = {
      title,
      description,
      category,
      area,
      location: location.trim() || undefined,
      incidentDate,
    };

    const result = updateIncidentSchema.safeParse(payload);

    if (!result.success) {
      toast.add({
        title: "Check your input",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    updateIncident.mutate(
      { incidentId: incident.id, payload: result.data, image },
      {
        onSuccess: () => {
          setImage(undefined);
          toast.add({
            title: "Incident updated",
            description: "The report details were saved.",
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

  return (
    <div>
      <DossierLabel number="03" title="Edit record" />
      <p className="mt-4 text-[1.05rem] text-slate-600 dark:text-slate-300/80">
        Corrections are recorded in the audit trail on the right.
      </p>
      <div className="mt-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-title" className={labelClassName}>
            Title
          </label>
          <Input
            id="edit-title"
            value={title}
            placeholder="Title"
            onChange={(event) => setTitle(event.target.value)}
            className={`${inputClassName} text-[1.05rem]`}
          />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-category" className={labelClassName}>
              Category
            </label>
            <SelectField
              id="edit-category"
              aria-label="Category"
              options={categoryOptions}
              value={category}
              onValueChange={(value) => setCategory(value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-area" className={labelClassName}>
              Area
            </label>
            <Input
              id="edit-area"
              value={area}
              placeholder="Area"
              onChange={(event) => setArea(event.target.value)}
              className={`${inputClassName} text-[1.05rem]`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-location" className={labelClassName}>
              Location
            </label>
            <Input
              id="edit-location"
              value={location}
              placeholder="Location"
              onChange={(event) => setLocation(event.target.value)}
              className={`${inputClassName} text-[1.05rem]`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="edit-date" className={labelClassName}>
              Incident date
            </label>
            <Input
              id="edit-date"
              type="date"
              value={incidentDate}
              onChange={(event) => setIncidentDate(event.target.value)}
              className={`${inputClassName} text-[1.05rem]`}
            />
          </div>
        </div>
        <ImageUploadField
          id="incident-image"
          label="Replace evidence image"
          value={image}
          onChange={handleImageChange}
          existingImageUrl={incident.imageUrl}
          dropzoneClassName="rounded-xl border-slate-200 bg-slate-50 hover:border-emerald-400/70 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-emerald-700"
          hint="Click or drop a new image here to replace the current evidence (up to 5 MB)"
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-description" className={labelClassName}>
            Description
          </label>
          <Textarea
            id="edit-description"
            value={description}
            placeholder="Description"
            onChange={(event) => setDescription(event.target.value)}
            className={cn(textareaClassName, "text-[1.05rem] resize-y")}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            disabled={updateIncident.isPending}
            onClick={handleUpdate}
            className="rounded-md p-4 font-semibold"
          >
            {updateIncident.isPending ? (
              <>
                <Spinner />
                Saving...
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function CommentsPanel({ incident }: { incident: AdminIncidentDetail }) {
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<IncidentComment | null>(null);

  const { data, isPending } = useIncidentComments(incident.id, {
    page,
    limit: 10,
    sortOrder: "desc",
  });
  const deleteComment = useDeleteIncidentComment();

  const comments = data?.data ?? [];
  const meta = data?.meta;

  const handleDelete = () => {
    if (!target) return;

    deleteComment.mutate(
      { incidentId: incident.id, commentId: target.id },
      {
        onSuccess: () => {
          toast.add({
            title: "Comment deleted",
            description: "The comment was removed.",
            type: "success",
          });
          setTarget(null);
        },
        onError: (error) => {
          toast.add({
            title: "Delete failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  return (
    <div>
      <DossierLabel number="04" title="Public comments" />
      <div className="mt-5">
        {isPending ? (
          <CommentsSkeleton rows={4} />
        ) : comments.length === 0 ? (
          <p className="border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            No comments have been posted on this incident.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {comments.map((comment) => (
              <li key={comment.id} className="flex items-start gap-4 py-4">
                <span className="flex size-9 shrink-0 items-center justify-center border border-slate-200 bg-stone-50 font-serif text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {comment.author.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {comment.author.name}
                      </p>
                      <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                        {formatDateTime(comment.createdAt)}
                        {comment.editedAt ? " · edited" : ""}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setTarget(comment)}
                      className="text-rose-600 hover:text-rose-700 dark:text-rose-400"
                    >
                      <Trash2 className="size-3.5" />
                      Remove
                    </Button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {comment.content}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {meta && meta.totalPages > 1 && (
        <div className="mt-5">
          <TablePagination
            page={page}
            totalPages={meta.totalPages}
            handlePageChange={setPage}
          />
        </div>
      )}

      <Dialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
      >
        <DialogContent className="rounded-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Delete comment?</DialogTitle>
            <DialogDescription>
              This removes the comment from the public incident page.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-sm"
              onClick={() => setTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-sm"
              disabled={deleteComment.isPending}
              onClick={handleDelete}
            >
              {deleteComment.isPending ? (
                <>
                  <Spinner />
                  Deleting...
                </>
              ) : (
                "Delete comment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DeleteIncidentSection({ incident }: { incident: AdminIncident }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const deleteIncident = useDeleteAdminIncident();

  const handleDelete = () => {
    deleteIncident.mutate(incident.id, {
      onSuccess: () => {
        toast.add({
          title: "Incident deleted",
          description: "The report and its history were removed.",
          type: "success",
        });
        router.push("/admin/incidents");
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
    <div className="px-5 py-6">
      <DossierLabel number="D" title="Destructive action" />
      <p className="mt-4 text-[0.9rem] text-slate-600 dark:text-slate-300">
        Permanently erase this case file, its evidence image, comments, and
        audit trail.
      </p>
      <Button
        type="button"
        variant="destructive"
        size="lg"
        onClick={() => setOpen(true)}
        className="mt-5 w-full justify-center rounded-sm border border-rose-300/70 dark:border-rose-800/70"
      >
        <Trash2 className="size-4" />
        Delete case file
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-sm sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              Delete this incident?
            </DialogTitle>
            <DialogDescription>
              This cannot be undone. The image will also be removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-sm"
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
