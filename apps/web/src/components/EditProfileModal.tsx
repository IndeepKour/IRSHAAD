"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, X } from "lucide-react";
import {
  apiFetch,
  mediaUrl,
  readFileAsDataUrl,
  uploadImage,
  type PublicUser,
} from "@/lib/api";

const MOOD_OPTIONS = [
  { value: "neutral", label: "Neutral" },
  { value: "happy", label: "Happy" },
  { value: "sad", label: "Sad" },
  { value: "love", label: "Love" },
  { value: "lonely", label: "Lonely" },
  { value: "motivated", label: "Motivated" },
  { value: "heartbreak", label: "Heartbreak" },
] as const;

type EditProfileModalProps = {
  open: boolean;
  user: PublicUser;
  onClose: () => void;
  onSaved: (user: PublicUser) => void;
};

export default function EditProfileModal({
  open,
  user,
  onClose,
  onSaved,
}: EditProfileModalProps) {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState(user.name ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [avatar, setAvatar] = useState<string | null>(user.avatar ?? null);
  const [moodPreference, setMoodPreference] = useState(
    user.moodPreference && MOOD_OPTIONS.some((m) => m.value === user.moodPreference)
      ? user.moodPreference
      : "neutral"
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    setName(user.name ?? "");
    setBio(user.bio ?? "");
    setAvatar(user.avatar ?? null);
    setMoodPreference(
      user.moodPreference &&
        MOOD_OPTIONS.some((m) => m.value === user.moodPreference)
        ? user.moodPreference
        : "neutral"
    );
    setError("");
  }, [open, user]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const handleAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      setUploading(true);
      setError("");

      const dataUrl = await readFileAsDataUrl(file);
      const url = await uploadImage(dataUrl);

      setAvatar(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload your photo"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = await apiFetch<{
        success: boolean;
        data: PublicUser;
      }>(
        "/users/profile",
        {
          method: "PUT",
          body: JSON.stringify({
            name: name.trim(),
            bio: bio.trim(),
            avatar,
            moodPreference,
          }),
        },
        true
      );

      onSaved({
        ...user,
        ...data.data,
        email: user.email,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your profile"
      );
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#2a1d15]/45 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[26px] bg-[#faf6f1] p-5 shadow-[0_24px_70px_rgba(50,35,25,0.28)] sm:rounded-[26px] sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#91867d]">
              Your space
            </p>
            <h2 className="font-serif text-2xl text-[#403832]">Edit profile</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-[#6f6259] transition hover:bg-[#ece2d8]"
          >
            <X size={18} />
          </button>
        </div>

        {/* AVATAR */}
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#dfd1c2] font-serif text-3xl text-[#5a4a3e]">
            {avatar ? (
              <img
                src={mediaUrl(avatar)}
                alt={name || user.username}
                className="h-full w-full object-cover"
              />
            ) : (
              (name || user.username).charAt(0).toUpperCase()
            )}
          </div>

          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8cec4] bg-white/60 px-4 py-2 text-xs text-[#4b3b32] transition hover:border-[#b3a598]">
              <Camera size={14} />
              {uploading ? "Uploading..." : "Change photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatar}
                disabled={uploading}
              />
            </label>

            {avatar && (
              <button
                type="button"
                onClick={() => setAvatar(null)}
                className="ml-3 text-xs text-[#91867d] transition hover:text-[#a04b3d]"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* NAME */}
        <label className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
          Name
        </label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={50}
          required
          minLength={2}
          className="mb-5 w-full rounded-xl border border-[#d8cec4] bg-white/70 px-4 py-2.5 text-sm text-[#403832] outline-none transition focus:border-[#a99b90]"
        />

        {/* BIO */}
        <label className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={300}
          rows={3}
          placeholder="A few words about you..."
          className="mb-5 w-full resize-none rounded-xl border border-[#d8cec4] bg-white/70 px-4 py-2.5 text-sm text-[#403832] outline-none transition placeholder:text-[#a99b90] focus:border-[#a99b90]"
        />

        {/* MOOD */}
        <label className="mb-2 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
          Current mood
        </label>
        <div className="mb-6 flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setMoodPreference(option.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                moodPreference === option.value
                  ? "border-[#4b3b32] bg-[#4b3b32] text-[#f5efe7]"
                  : "border-[#d8cec4] bg-white/60 text-[#5f534b] hover:border-[#b3a598]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-[#f4e3de] px-3 py-2 text-xs text-[#7b4037]">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-5 py-2.5 text-sm text-[#81766d] transition hover:text-[#4b3b32]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-full bg-[#4b3b32] px-6 py-2.5 text-sm text-[#f5efe7] transition hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
