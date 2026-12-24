"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { TableSkeleton } from "@/components/skeletons/admin-skeletons";
import { Input } from "@/components/ui/input";
import SelectField from "@/components/ui/select-field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TablePagination from "@/components/ui/table-pagination";
import { useAdminIncidents } from "@/hooks";
import { formatDate, humanize } from "@/lib/format";
import type { IncidentCategory, IncidentStatus } from "@/types";

const PAGE_SIZE = 10;

const statusOptions: Array<{ value: "" | IncidentStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const categoryOptions: Array<{ value: "" | IncidentCategory; label: string }> =
  [
    { value: "", label: "All categories" },
    { value: "HARASSMENT", label: "Harassment" },
    { value: "THEFT", label: "Theft" },
    { value: "SUSPICIOUS_ACTIVITY", label: "Suspicious activity" },
    { value: "UNSAFE_AREA", label: "Unsafe area" },
    { value: "OTHER", label: "Other" },
  ];

const categoryBadgeColors: Record<IncidentCategory, string> = {
  HARASSMENT:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300",
  THEFT:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  SUSPICIOUS_ACTIVITY:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300",
  UNSAFE_AREA:
    "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300",
  OTHER:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300",
};

export default function AdminIncidentsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | IncidentStatus>("");
  const [category, setCategory] = useState<"" | IncidentCategory>("");

  const { data, isPending } = useAdminIncidents({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    status: status || undefined,
    category: category || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
    pendingFirst: true,
  });

  const incidents = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Incident Queue</h1>
        <p className="pt-1 text-[1.1rem] text-slate-600 dark:text-slate-300">
          Review reports, update details, and moderate published incidents.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center">
        <div className="relative w-full flex-1">
          <Search
            aria-hidden="true"
            className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-600 dark:text-slate-300"
          />
          <Input
            placeholder="Search title, description, or area"
            value={search}
            className="w-full h-11 rounded-xl bg-slate-100 dark:bg-slate-800/80 border-0 pl-11 md:text-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus-visible:ring-emerald-500/60 transition-all placeholder:text-[1.1rem] placeholder:text-slate-600 dark:placeholder:text-slate-300"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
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
          <SelectField
            aria-label="Filter by category"
            className="w-full sm:w-64 text-[1.1rem]"
            options={categoryOptions}
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {isPending ? (
        <TableSkeleton columns={6} rows={PAGE_SIZE} label="Loading incidents" />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Table className="min-w-237.5">
              <TableHeader className="bg-slate-50/80 dark:bg-slate-950/40">
                <TableRow className="border-slate-200 hover:bg-transparent dark:border-slate-800">
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Incident
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Description
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Category
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Area
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Date
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Reporter
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incidents.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={6}
                      className="h-32 px-5 text-center text-sm text-muted-foreground"
                    >
                      No incidents found.
                    </TableCell>
                  </TableRow>
                ) : (
                  incidents.map((incident) => (
                    <TableRow
                      key={incident.id}
                      aria-label={`Open incident: ${incident.title}`}
                      tabIndex={0}
                      onClick={() =>
                        router.push(`/admin/incidents/${incident.id}`)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          router.push(`/admin/incidents/${incident.id}`);
                        }
                      }}
                      className="cursor-pointer border-slate-100 text-[1.05rem] transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-500 dark:border-slate-800/80 dark:hover:bg-slate-800/40"
                    >
                      <TableCell className="max-w-72 px-5 py-3.5">
                        <div className="max-w-64">
                          <p className="truncate font-semibold text-slate-700 dark:text-slate-300">
                            {incident.title}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-72 px-5 py-3.5">
                        <div className="max-w-64">
                          <p className="mt-0.5 truncate font-normal text-slate-700 dark:text-slate-300">
                            {incident.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-1 text-sm ${categoryBadgeColors[incident.category]}`}
                        >
                          {humanize(incident.category)}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-56 truncate px-5 py-3.5 text-slate-700 dark:text-slate-300">
                        {incident.area}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                        {formatDate(incident.incidentDate)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
                            {incident.reporter.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="text-slate-800 dark:text-slate-200">
                            {incident.reporter.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <StatusBadge value={incident.status} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 text-sm text-muted-foreground">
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
    </div>
  );
}
