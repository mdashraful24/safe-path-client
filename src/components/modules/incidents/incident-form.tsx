"use client";

import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import ImageUploadField from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/ui/select-field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCreateIncident, useUpdateMyIncident } from "@/hooks";
import { humanize } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import type {
  CreateIncidentPayload,
  IncidentCategory,
  MyIncident,
} from "@/types";
import { incidentCreateSchema, incidentUpdateSchema } from "@/validation";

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

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const inputClassName =
  "h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-700 transition-all placeholder:text-slate-500 focus:outline-none focus:ring-0 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:placeholder:text-slate-400";

const textareaClassName =
  "min-h-36 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-6 text-slate-700 transition-all placeholder:text-slate-500 focus:outline-none focus:ring-0 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:placeholder:text-slate-400";

const labelClassName =
  "text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300";

export default function IncidentForm({
  incident,
  cancelHref = "/dashboard/incidents",
}: {
  incident?: MyIncident;
  cancelHref?: string;
}) {
  const router = useRouter();
  const isEditing = Boolean(incident);

  const [title, setTitle] = useState(incident?.title ?? "");
  const [description, setDescription] = useState(incident?.description ?? "");
  const [category, setCategory] = useState<IncidentCategory>(
    incident?.category ?? "HARASSMENT",
  );
  const [area, setArea] = useState(incident?.area ?? "");
  const [location, setLocation] = useState(incident?.location ?? "");
  const [latitude, setLatitude] = useState(
    incident?.latitude != null ? String(incident.latitude) : "",
  );
  const [longitude, setLongitude] = useState(
    incident?.longitude != null ? String(incident.longitude) : "",
  );
  const [incidentDate, setIncidentDate] = useState(
    incident?.incidentDate.slice(0, 10) ?? "",
  );
  const [image, setImage] = useState<File | undefined>();

  const createIncident = useCreateIncident();
  const updateIncident = useUpdateMyIncident();

  const isPending = createIncident.isPending || updateIncident.isPending;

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

  const handleSubmit = () => {
    const payload: CreateIncidentPayload = {
      title,
      description,
      category,
      area,
      location: location.trim() || undefined,
      latitude: latitude.trim() ? Number(latitude) : undefined,
      longitude: longitude.trim() ? Number(longitude) : undefined,
      incidentDate,
    };

    const result = isEditing
      ? incidentUpdateSchema.safeParse(payload)
      : incidentCreateSchema.safeParse(payload);

    if (!result.success) {
      toast.add({
        title: "Check your report",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    if (incident) {
      updateIncident.mutate(
        { incidentId: incident.id, payload: result.data, image },
        {
          onSuccess: () => {
            setImage(undefined);
            toast.add({
              title: "Report updated",
              description: "Your incident report has been updated.",
              type: "success",
            });
            router.push(`/dashboard/incidents/${incident.id}`);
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
      return;
    }

    createIncident.mutate(
      { payload: result.data as CreateIncidentPayload, image },
      {
        onSuccess: (response) => {
          toast.add({
            title: "Report submitted",
            description:
              "Your incident is pending review. You can edit it until it is reviewed.",
            type: "success",
          });
          const incidentId = response.data?.id;
          router.push(
            incidentId
              ? `/dashboard/incidents/${incidentId}`
              : "/dashboard/incidents",
          );
        },
        onError: (error) => {
          toast.add({
            title: "Submission failed",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="mb-5 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Report details
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Describe what happened and where it took place.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className={labelClassName} htmlFor="incident-title">
              Title
            </label>
            <Input
              id="incident-title"
              placeholder="What happened?"
              className={inputClassName}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className={labelClassName} htmlFor="incident-description">
              Description
            </label>
            <Textarea
              id="incident-description"
              placeholder="Describe the incident and any details that could help others."
              className={textareaClassName}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-category">
                Category
              </label>
              <SelectField
                id="incident-category"
                aria-label="Category"
                options={categoryOptions}
                value={category}
                onValueChange={(value) => setCategory(value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-date">
                Incident date
              </label>
              <Input
                id="incident-date"
                type="date"
                className={inputClassName}
                value={incidentDate}
                onChange={(event) => setIncidentDate(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-area">
                Area
              </label>
              <Input
                id="incident-area"
                placeholder="Neighbourhood or district"
                className={inputClassName}
                value={area}
                onChange={(event) => setArea(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-location">
                Location
              </label>
              <Input
                id="incident-location"
                placeholder="Street, landmark, or address"
                className={inputClassName}
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
        <div className="mb-5 border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Optional details
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Coordinates and supporting media help reviewers verify your report.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-latitude">
                Latitude
              </label>
              <Input
                id="incident-latitude"
                type="number"
                step="any"
                placeholder="Optional"
                className={inputClassName}
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className={labelClassName} htmlFor="incident-longitude">
                Longitude
              </label>
              <Input
                id="incident-longitude"
                type="number"
                step="any"
                placeholder="Optional"
                className={inputClassName}
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
              />
            </div>
          </div>

          <ImageUploadField
            id="incident-image"
            label="Supporting image"
            value={image}
            onChange={handleImageChange}
            existingImageUrl={incident?.imageUrl}
            dropzoneClassName="border-slate-200 bg-slate-50 hover:border-emerald-400/70 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-emerald-700"
            hint={
              isEditing && incident?.imageUrl
                ? "Choose a new image to replace the current one, or drop it here"
                : "Click or drop an image here (optional, up to 5 MB)"
            }
          />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:px-7">
        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="size-5" />
          </div>
          <p>
            {isEditing
              ? "Your updates stay private until reviewed."
              : "Your report will be reviewed before publication."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={cancelHref}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-4" />
            Cancel
          </Link>
          <Button type="button" disabled={isPending} onClick={handleSubmit}>
            {isPending ? (
              <>
                <Spinner />
                {isEditing ? "Saving..." : "Submitting..."}
              </>
            ) : isEditing ? (
              "Save changes"
            ) : (
              "Submit report"
            )}
          </Button>
        </div>
      </section>
    </div>
  );
}
