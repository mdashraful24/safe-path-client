"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import StatusBadge from "@/components/dashboard/status-badge";
import { TableSkeleton } from "@/components/skeletons/admin-skeletons";
import { Button } from "@/components/ui/button";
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
  useAdminContactMessages,
  useReplyToAdminContactMessage,
} from "@/hooks";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import type {
  AdminContactMessage,
  ContactMessageStatus,
  ContactTopic,
} from "@/types";

const PAGE_SIZE = 10;

const statusOptions: Array<{
  value: "" | ContactMessageStatus;
  label: string;
}> = [
  { value: "", label: "All statuses" },
  { value: "NEW", label: "New" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "RESOLVED", label: "Resolved" },
];

const topicOptions: Array<{ value: "" | ContactTopic; label: string }> = [
  { value: "", label: "All topics" },
  { value: "GENERAL", label: "General question" },
  { value: "REPORT_ISSUE", label: "Incident report issue" },
  { value: "ACCOUNT", label: "Account help" },
  { value: "SAFETY", label: "Safety concern" },
  { value: "PARTNERSHIP", label: "Partnership or press" },
  { value: "OTHER", label: "Something else" },
];

const topicLabels: Record<ContactTopic, string> = {
  GENERAL: "General question",
  REPORT_ISSUE: "Incident report issue",
  ACCOUNT: "Account help",
  SAFETY: "Safety concern",
  PARTNERSHIP: "Partnership or press",
  OTHER: "Something else",
};

export default function AdminContactsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState<"" | ContactMessageStatus>("");
  const [topic, setTopic] = useState<"" | ContactTopic>("");
  const [detailTarget, setDetailTarget] = useState<AdminContactMessage | null>(
    null,
  );
  const [replyTarget, setReplyTarget] = useState<AdminContactMessage | null>(
    null,
  );
  const [replyMessage, setReplyMessage] = useState("");

  const { data, isPending } = useAdminContactMessages({
    page,
    limit: PAGE_SIZE,
    searchTerm: searchTerm || undefined,
    status: status || undefined,
    topic: topic || undefined,
    sortOrder: "desc",
  });

  const replyToMessage = useReplyToAdminContactMessage();

  const messages = data?.data ?? [];
  const meta = data?.meta;

  const openReply = (message: AdminContactMessage) => {
    setDetailTarget(null);
    setReplyTarget(message);
    setReplyMessage("");
  };

  const handleReply = () => {
    if (!replyTarget) return;

    if (replyMessage.trim().length < 2) {
      toast.add({
        title: "Reply required",
        description: "Please enter at least 2 characters.",
        type: "error",
      });
      return;
    }

    replyToMessage.mutate(
      {
        contactId: replyTarget.id,
        payload: { message: replyMessage.trim() },
      },
      {
        onSuccess: (response) => {
          const emailSent = response.data?.emailSent;
          toast.add({
            title: emailSent ? "Reply sent" : "Reply saved",
            description: emailSent
              ? `Your reply was emailed to ${replyTarget.email}.`
              : "The reply was saved, but the email could not be sent.",
            type: emailSent ? "success" : "error",
          });
          setReplyTarget(null);
          setReplyMessage("");
        },
        onError: (error) => {
          toast.add({
            title: "Reply failed",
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
        <h1 className="text-2xl font-bold tracking-tight">Contact messages</h1>
        <p className="pt-1 text-[1.1rem] text-slate-600 dark:text-slate-300">
          Read messages sent from the contact form and reply by email.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 shadow">
        <div className="relative w-full">
          <Search
            aria-hidden="true"
            className="absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-slate-600 dark:text-slate-300"
          />
          <Input
            placeholder="Search name, email, subject or message"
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
            className="w-full sm:w-56 text-[1.1rem]"
            options={statusOptions}
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
          <SelectField
            aria-label="Filter by topic"
            className="w-full sm:w-64 text-[1.1rem]"
            options={topicOptions}
            value={topic}
            onValueChange={(value) => {
              setTopic(value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {isPending ? (
        <TableSkeleton columns={8} rows={8} label="Loading contact messages" />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <Table className="min-w-225">
              <TableHeader className="bg-slate-50/80 dark:bg-slate-950/40">
                <TableRow className="border-slate-200 hover:bg-transparent dark:border-slate-800">
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Sender Name
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Sender Email
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Topic
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Subject
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Status
                  </TableHead>
                  <TableHead className="h-12 px-5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Received
                  </TableHead>
                  <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Details
                  </TableHead>
                  {/* <TableHead className="h-12 px-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Reply
                  </TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={8}
                      className="h-32 px-5 text-center text-sm text-muted-foreground"
                    >
                      No contact messages found.
                    </TableCell>
                  </TableRow>
                ) : (
                  messages.map((message) => (
                    <TableRow
                      key={message.id}
                      className="border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800/80 dark:hover:bg-slate-800/40 text-[1.05rem]"
                    >
                      <TableCell className="px-5 py-2">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
                            {message.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {message.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-2 text-slate-600 dark:text-slate-300">
                        {message.email}
                      </TableCell>
                      <TableCell className="px-5 py-2">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {topicLabels[message.topic]}
                        </span>
                      </TableCell>
                      <TableCell
                        className="max-w-64 truncate px-5 py-2 text-slate-700 dark:text-slate-300"
                        title={message.subject}
                      >
                        {message.subject}
                      </TableCell>
                      <TableCell className="px-5 py-2">
                        <StatusBadge value={message.status} />
                      </TableCell>
                      <TableCell className="px-5 py-2 text-slate-700 dark:text-slate-300">
                        {formatDateTime(message.createdAt)}
                      </TableCell>
                      <TableCell className="px-5 py-2 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          className="font-semibold"
                          onClick={() => setDetailTarget(message)}
                        >
                          {message.reply ? "Replied" : "Details"}
                        </Button>
                      </TableCell>
                      {/* <TableCell className="px-5 py-2 text-right">
                        <Button
                          type="button"
                          variant={message.reply ? "outline" : "default"}
                          size="lg"
                          className="font-semibold"
                          disabled={Boolean(message.reply)}
                          onClick={() => openReply(message)}
                        >
                          {message.reply ? "Replied" : "Reply"}
                        </Button>
                      </TableCell> */}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            {/* <span>{meta ? `${meta.total} messages` : ""}</span> */}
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
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
      >
        <DialogContent
          className="overflow-hidden rounded-3xl p-0 sm:max-w-2xl"
          closeButtonClassName="text-white hover:bg-white/15 hover:text-white focus-visible:ring-white/60"
        >
          {detailTarget && (
            <>
              <div className="relative overflow-hidden border-b border-slate-800/40 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-6 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-emerald-500/25 blur-3xl"
                />
                <div className="relative flex items-start gap-4">
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold text-white ring-2 ring-white/20">
                    {detailTarget.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="truncate text-xl font-bold text-white">
                      {detailTarget.subject}
                    </DialogTitle>
                    <DialogDescription className="mt-1 break-all text-[1.05rem] text-slate-300">
                      From {detailTarget.name} ({detailTarget.email})
                    </DialogDescription>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[0.75rem] font-bold font-serif text-emerald-300">
                        {topicLabels[detailTarget.topic]}
                      </span>
                      <StatusBadge
                        value={detailTarget.status}
                        className="-py-[0.1rem]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="max-h-[55vh] overflow-y-auto px-6 py-3 scrollbar-none">
                <section className="flex flex-col gap-3">
                  <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300/90">
                    Message details
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Sender" value={detailTarget.name} />
                    <Field label="Email address" value={detailTarget.email} />
                    <Field
                      label="Received"
                      value={formatDateTime(detailTarget.createdAt)}
                    />
                    <Field
                      label="Topic"
                      value={topicLabels[detailTarget.topic]}
                    />
                  </div>
                  <Field label="Message" value={detailTarget.message} preWrap />
                  {/* <Field label="Message ID" value={detailTarget.id} mono /> */}
                </section>

                <div className="my-5 h-px bg-slate-100 dark:bg-slate-800" />

                <section className="flex flex-col gap-3">
                  <h3 className="text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-slate-300/90">
                    Support reply
                  </h3>
                  {detailTarget.reply ? (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field
                          label="Sent"
                          value={formatDateTime(detailTarget.repliedAt)}
                        />
                        <Field
                          label="Sent by"
                          value={
                            detailTarget.repliedBy?.name ?? "SafePath Support"
                          }
                        />
                      </div>
                      <Field label="Reply" value={detailTarget.reply} preWrap />
                    </>
                  ) : (
                    <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600/80 dark:text-slate-300/80">
                        Status
                      </span>
                      <span className="text-[1.05rem] text-slate-900 dark:text-white">
                        No reply sent yet.
                      </span>
                    </div>
                  )}
                </section>
              </div>

              <div className="flex flex-row items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/40">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setDetailTarget(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={() => openReply(detailTarget)}
                >
                  {detailTarget.reply ? "Send another reply" : "Reply"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(replyTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setReplyTarget(null);
            setReplyMessage("");
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Send reply</DialogTitle>
            <DialogDescription>
              Your response will be emailed to the sender and this message will
              be marked as resolved.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Recipient
            </p>
            <p className="text-[1.05rem] font-medium text-slate-900 dark:text-white">
              {replyTarget?.name}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {replyTarget?.email}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-reply-message"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600/85 dark:text-slate-300/80"
            >
              Reply message
            </label>
            <Textarea
              id="contact-reply-message"
              placeholder="Write your reply"
              value={replyMessage}
              className="min-h-36 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[1.07rem] text-slate-700 transition-all placeholder:text-[1.05rem] placeholder:text-slate-500 focus:outline-none focus:ring-0 focus-visible:border-emerald-500/60 focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300 dark:placeholder:text-slate-300/90"
              onChange={(event) => setReplyMessage(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setReplyTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={replyToMessage.isPending}
              onClick={handleReply}
            >
              {replyToMessage.isPending ? (
                <>
                  <Spinner />
                  Sending...
                </>
              ) : (
                "Send reply"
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
  preWrap = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  preWrap?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-slate-100 bg-slate-100/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/30">
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600/80 dark:text-slate-300/80">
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
