"use client";

import { Camera, ImagePlus, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

type ImageUploadFieldProps = {
  value?: File;
  onChange: (file?: File) => void;
  existingImageUrl?: string | null;
  onRemoveExisting?: () => void;
  label?: string;
  hint?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  dropzoneClassName?: string;
};

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ImageUploadField({
  value,
  onChange,
  existingImageUrl,
  onRemoveExisting,
  label = "Profile photo",
  hint = "Click or drop an image here",
  id,
  disabled = false,
  className,
  dropzoneClassName,
}: ImageUploadFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(value);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const displayUrl = previewUrl ?? existingImageUrl ?? null;
  const hasSelection = Boolean(value || existingImageUrl);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    onChange(file);
  };

  const handleRemove = () => {
    if (value) {
      onChange(undefined);
    } else if (existingImageUrl) {
      onRemoveExisting?.();
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
        {label}
      </span>
      <div
        role="group"
        aria-label={`${label} upload area`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!disabled) handleFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-all focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/60",
          isDragging
            ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/20"
            : "border-slate-200 bg-slate-50/60 hover:border-emerald-400/70 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-emerald-700",
          dropzoneClassName,
          disabled && "pointer-events-none opacity-60",
        )}
      >
        <div
          style={
            displayUrl ? { backgroundImage: `url("${displayUrl}")` } : undefined
          }
          className={cn(
            "flex size-20 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 bg-cover bg-center text-slate-400 dark:border-slate-700 dark:bg-slate-800",
            displayUrl && "border-emerald-400/50",
          )}
        >
          {!displayUrl && <ImagePlus className="size-6" />}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-semibold text-emerald-600 transition-colors hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            <Camera className="size-4" />
            {hasSelection ? "Change image" : "Upload image"}
          </label>
          <p className="truncate text-xs text-slate-600 dark:text-slate-300/80">
            {value
              ? `${value.name} · ${formatFileSize(value.size)}`
              : hasSelection
                ? "Current photo selected"
                : hint}
          </p>
          {hasSelection && onRemoveExisting !== undefined && (
            <button
              type="button"
              disabled={disabled}
              onClick={handleRemove}
              className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-rose-600 transition-colors hover:text-rose-700 disabled:opacity-60 dark:text-rose-400 dark:hover:text-rose-300"
            >
              <X className="size-3.5" />
              Remove image
            </button>
          )}
        </div>

        <input
          id={inputId}
          type="file"
          accept="image/*"
          autoComplete="off"
          disabled={disabled}
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
          className="sr-only"
        />
      </div>
    </div>
  );
}
