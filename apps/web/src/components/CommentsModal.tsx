"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Send, Trash2, X } from "lucide-react";
import {
  apiFetch,
  authorName,
  authorUsername,
  getStoredUser,
  getToken,
  mediaUrl,
  type CommentData,
  type Paginated,
} from "@/lib/api";

type CommentsModalProps = {
  postId: string;
  open: boolean;
  onClose: () => void;
  onCountChange: (count: number) => void;
};

function currentUserId(): string {
  const user = getStoredUser();
  return user?._id || user?.id || "";
}

export default function CommentsModal({
  postId,
  open,
  onClose,
  onCountChange,
}: CommentsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState("");

  const onCountChangeRef = useRef(onCountChange);

  useEffect(() => {
    onCountChangeRef.current = onCountChange;
  }, [onCountChange]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    setUserId(currentUserId());
    setError("");
    setLoading(true);

    apiFetch<Paginated<CommentData>>(
      `/comments/${postId}?page=1&limit=100`
    )
      .then((data) => {
        setComments(data.data ?? []);
        onCountChangeRef.current(data.total ?? data.data?.length ?? 0);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Could not load comments"
        );
      })
      .finally(() => setLoading(false));
  }, [open, postId]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const content = text.trim();

    if (!content) return;

    if (!getToken()) {
      setError("Sign in to join the conversation.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const data = await apiFetch<{
        success: boolean;
        data: CommentData;
        commentsCount: number;
      }>(
        `/comments/${postId}`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
        true
      );

      setComments((previous) => [data.data, ...previous]);
      setText("");
      onCountChange(data.commentsCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not add your comment"
      );
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!getToken()) return;

    try {
      setError("");

      const data = await apiFetch<{
        success: boolean;
        commentsCount: number;
      }>(
        `/comments/${commentId}`,
        { method: "DELETE" },
        true
      );

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );
      onCountChange(data.commentsCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete the comment"
      );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#2a1d15]/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[26px] bg-[#faf6f1] shadow-[0_24px_70px_rgba(50,35,25,0.28)] sm:rounded-[26px]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Comments"
      >
        <div className="flex items-center justify-between border-b border-[#e4d9ce] px-5 py-4">
          <div>
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#91867d]">
              Conversation
            </p>
            <h2 className="font-serif text-xl text-[#403832]">Comments</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="rounded-full p-2 text-[#6f6259] transition hover:bg-[#ece2d8]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <p className="py-8 text-center text-sm text-[#91867d]">
              Loading comments...
            </p>
          ) : comments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d8cec4] px-5 py-8 text-center text-sm text-[#91867d]">
              No comments yet. Be the first to respond.
            </div>
          ) : (
            <ul className="space-y-4">
              {comments.map((comment) => {
                const name = authorName(comment.author);
                const username = authorUsername(comment.author);
                const avatar =
                  typeof comment.author === "string"
                    ? null
                    : comment.author.avatar;

                return (
                  <li key={comment._id} className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dfd1c2] text-sm text-[#5a4a3e]">
                      {avatar ? (
                        <img
                          src={mediaUrl(avatar)}
                          alt={name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        name.charAt(0).toUpperCase()
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-xs font-medium text-[#403832]">
                          {name}
                          {username && (
                            <span className="ml-1.5 font-normal text-[#a09184]">
                              @{username}
                            </span>
                          )}
                        </p>

                        {String(
                          typeof comment.author === "string"
                            ? comment.author
                            : comment.author?._id
                        ) === userId && (
                          <button
                            type="button"
                            onClick={() => handleDelete(comment._id)}
                            aria-label="Delete comment"
                            className="shrink-0 rounded-full p-1 text-[#a09184] transition hover:bg-[#f1e3dc] hover:text-[#a04b3d]"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      <p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#5f534b]">
                        {comment.content}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {error && (
          <p className="mx-5 mb-3 rounded-xl bg-[#f4e3de] px-3 py-2 text-xs text-[#7b4037]">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[#e4d9ce] bg-[#f5eee7] px-4 py-3"
        >
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={1000}
            placeholder="Write a comment..."
            className="min-w-0 flex-1 rounded-full border border-[#d8cec4] bg-white/70 px-4 py-2.5 text-sm text-[#403832] outline-none transition placeholder:text-[#a99b90] focus:border-[#a99b90]"
          />

          <button
            type="submit"
            disabled={sending || !text.trim()}
            aria-label="Send comment"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4b3b32] text-[#f5efe7] transition hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}
