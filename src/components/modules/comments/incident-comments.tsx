"use client";

import { MessageSquare, Pencil, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CommentsSkeleton } from "@/components/skeletons/incident-skeletons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import TablePagination from "@/components/ui/table-pagination";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import UserAvatar from "@/components/ui/user-avatar";
import {
  useCreateComment,
  useDeleteComment,
  useGetSession,
  useIncidentComments,
  useUpdateComment,
} from "@/hooks";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/utils";
import type { IncidentComment } from "@/types";
import { commentSchema } from "@/validation";

const PAGE_SIZE = 10;

export default function IncidentComments({
  incidentId,
}: {
  incidentId: string;
}) {
  const { data: meData } = useGetSession();
  const currentUser = meData?.data;

  const [page, setPage] = useState(1);
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<IncidentComment | null>(
    null,
  );

  const { data, isPending } = useIncidentComments(incidentId, {
    page,
    limit: PAGE_SIZE,
    sortOrder: "desc",
  });
  const createComment = useCreateComment();
  const updateComment = useUpdateComment();
  const deleteComment = useDeleteComment();

  const comments = data?.data ?? [];
  const meta = data?.meta;

  const handleCreate = () => {
    const result = commentSchema.safeParse({ content });

    if (!result.success) {
      toast.add({
        title: "Check your comment",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    createComment.mutate(
      { incidentId, content: result.data.content },
      {
        onSuccess: () => {
          setContent("");
          setPage(1);
          toast.add({
            title: "Comment posted",
            description: "Your comment is now visible.",
            type: "success",
          });
        },
        onError: (error) => {
          toast.add({
            title: "Could not post comment",
            description: getErrorMessage(error),
            type: "error",
          });
        },
      },
    );
  };

  const handleUpdate = (commentId: string) => {
    const result = commentSchema.safeParse({ content: editingContent });

    if (!result.success) {
      toast.add({
        title: "Check your comment",
        description: result.error.issues[0]?.message,
        type: "error",
      });
      return;
    }

    updateComment.mutate(
      {
        incidentId,
        commentId,
        content: result.data.content,
      },
      {
        onSuccess: () => {
          setEditingId(null);
          setEditingContent("");
          toast.add({
            title: "Comment updated",
            description: "Your changes were saved.",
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

  const handleDelete = () => {
    if (!deleteTarget) return;

    deleteComment.mutate(
      { incidentId, commentId: deleteTarget.id },
      {
        onSuccess: () => {
          setDeleteTarget(null);
          toast.add({
            title: "Comment deleted",
            description: "Your comment was removed.",
            type: "success",
          });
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
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <MessageSquare className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Community discussion
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Share helpful updates or context about this incident.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
          {meta?.total ?? comments.length}{" "}
          {(meta?.total ?? comments.length) === 1 ? "comment" : "comments"}
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-6">
        {currentUser ? (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex gap-3">
              <UserAvatar
                name={currentUser.name}
                imageUrl={currentUser.imageUrl}
                className="size-9 rounded-full bg-linear-to-br from-slate-800 to-slate-950 text-sm font-semibold text-white dark:from-slate-100 dark:to-slate-400 dark:text-black"
              />
              <div className="min-w-0 flex-1">
                <p className="mb-2 text-sm font-medium text-slate-900 dark:text-white">
                  Comment as {currentUser.name}
                </p>
                <Textarea
                  placeholder="Add a helpful comment..."
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  className="min-h-20 resize-y border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-900 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus-visible:border-slate-200 focus-visible:ring-2 focus-visible:ring-emerald-500/80 dark:focus-visible:border-slate-700"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Be respectful and share only verified information.
                  </p>
                  <Button
                    type="button"
                    disabled={createComment.isPending}
                    onClick={handleCreate}
                    className="rounded-full"
                  >
                    {createComment.isPending ? (
                      <>
                        <Spinner />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Post comment
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-5 text-slate-600 dark:border-slate-700 dark:bg-slate-950/30 dark:text-slate-300">
            <Link
              href="/login"
              className="font-semibold text-emerald-600 underline underline-offset-4 dark:text-emerald-400"
            >
              Log in
            </Link>{" "}
            to join the conversation and share updates.
          </div>
        )}

        {isPending ? (
          <CommentsSkeleton />
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-950/20">
            <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-xs dark:bg-slate-900 dark:text-slate-500">
              <MessageSquare className="size-5" />
            </div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No comments yet
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Be the first to add useful context for others following this
              incident.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {comments.map((comment) => {
              const isOwner = currentUser?.id === comment.author.id;
              const isEditing = editingId === comment.id;

              return (
                <article
                  key={comment.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/20"
                >
                  <div className="flex items-start gap-3">
                    <UserAvatar
                      name={comment.author.name}
                      imageUrl={comment.author.imageUrl}
                      className="size-9 rounded-full bg-linear-to-br from-slate-800 to-slate-950 text-sm font-semibold text-white dark:from-slate-100 dark:to-slate-400 dark:text-black"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {comment.author.name}
                            </p>
                            {isOwner && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[0.8rem] font-semibold tracking-wide text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                                You
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300/80">
                            {formatDateTime(comment.createdAt)}
                            {comment.editedAt ? " · edited" : ""}
                          </p>
                        </div>

                        {isOwner && !isEditing && (
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              className="flex items-center gap-1 rounded-full px-2 py-1 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                              onClick={() => {
                                setEditingId(comment.id);
                                setEditingContent(comment.content);
                              }}
                            >
                              <Pencil className="size-3.5" />
                              <p>Edit</p>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              className="flex items-center gap-1 rounded-full px-2 py-1 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/30"
                              onClick={() => setDeleteTarget(comment)}
                            >
                              <Trash2 className="size-3.5" />
                              <p>Delete</p>
                            </Button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-3 flex flex-col gap-3">
                          <Textarea
                            value={editingContent}
                            onChange={(event) =>
                              setEditingContent(event.target.value)
                            }
                            className="min-h-20 resize-y border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-900 focus-visible:border-slate-200 focus-visible:ring-2 focus-visible:ring-emerald-500/80 dark:focus-visible:border-slate-700"
                          />
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              size="sm"
                              className="rounded-full font-semibold"
                              disabled={updateComment.isPending}
                              onClick={() => handleUpdate(comment.id)}
                            >
                              {updateComment.isPending ? <Spinner /> : null}
                              Save changes
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="rounded-full"
                              onClick={() => {
                                setEditingId(null);
                                setEditingContent("");
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-3 whitespace-pre-wrap font-serif leading-6 text-slate-700 dark:text-slate-300">
                          {comment.content}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {meta && meta.totalPages > 1 && (
          <div className="border-t border-slate-200/80 pt-2 dark:border-slate-800">
            <TablePagination
              page={page}
              totalPages={meta.totalPages}
              handlePageChange={setPage}
            />
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete comment?</DialogTitle>
            <DialogDescription>
              This removes your comment from the incident page. This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="rounded-full"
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
    </section>
  );
}
