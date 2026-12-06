export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

/** API root without the /api/v1 suffix — used for uploads and WebSockets. */
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/i, "").replace(
  /\/$/,
  ""
);

/** Turn a relative upload path such as /uploads/a.png into a full URL. */
export function mediaUrl(url?: string | null): string {
  if (!url) return "";

  if (/^(https?:|data:|blob:)/i.test(url)) return url;

  return `${API_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** WebSocket endpoint for live group chat. */
export function getWebSocketUrl(token: string): string {
  const configured = process.env.NEXT_PUBLIC_WS_URL;
  const base = (configured || API_ORIGIN.replace(/^http/i, "ws")).replace(
    /\/$/,
    ""
  );

  return `${base}/ws?token=${encodeURIComponent(token)}`;
}

export interface PublicUser {
  id?: string;
  /** Some endpoints (such as /users/me) return the raw Mongo shape. */
  _id?: string;
  name: string;
  username: string;
  email?: string;
  bio?: string;
  avatar?: string | null;
  moodPreference?: string;
  role?: string;
  createdAt?: string;
}

export interface Author {
  _id: string;
  name: string;
  username: string;
  avatar?: string | null;
}

export interface PostDesign {
  size?: "square" | "portrait" | "tall" | "story" | "landscape";
  backgroundType?: "color" | "image" | "template";
  backgroundColor?: string;
  backgroundUrl?: string | null;
  templateId?: string | null;
  textColor?: string;
  fontFamily?: string;
  fontSize?: number;
  alignment?: "left" | "center" | "right";
  /** Vertical placement of the words inside the card. */
  verticalAlign?: "top" | "center" | "bottom";
  /** Optional CSS filter string, e.g. "sepia(.15) saturate(1.1)". */
  filter?: string;
  effects?: {
    overlay?: number;
    blur?: number;
    grain?: boolean;
    vignette?: boolean;
  };
  stickers?: unknown[];
}

export interface PostPage {
  content: string;
  design?: PostDesign;
}

export interface PostData {
  _id: string;
  title?: string;
  content: string;
  type: "shayari" | "quote" | "poem";
  mood: string;
  author: Author | string;
  likes: number;
  commentsCount: number;
  likedByMe?: boolean;
  createdAt: string;
  design?: PostDesign;
  pages?: PostPage[];
}

export interface CommentData {
  _id: string;
  content: string;
  author: Author | string;
  post: string;
  createdAt: string;
}

export interface Paginated<T> {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: T[];
}

/** Readable display name from a populated author or a plain id. */
export function authorName(author?: Author | string | null): string {
  if (!author) return "Unknown";
  if (typeof author === "string") return "Unknown";
  return author.name?.trim() || author.username || "Unknown";
}

/** Username for linking to a public profile, when available. */
export function authorUsername(author?: Author | string | null): string {
  if (!author || typeof author === "string") return "";
  return author.username || "";
}

/** Convert a browser File into the data URL the upload endpoint expects. */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image"));

    reader.readAsDataURL(file);
  });
}

/** Persist an image and return its public /uploads/... path. */
export async function uploadImage(image: string): Promise<string> {
  const data = await apiFetch<{ success: boolean; url: string }>(
    "/media/upload",
    {
      method: "POST",
      body: JSON.stringify({ image }),
    },
    true
  );

  return data.url;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function getStoredUser(): PublicUser | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem("user");

  if (!raw) return null;

  try {
    return JSON.parse(raw) as PublicUser;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (authenticated) {
    const token = getToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data as { message?: string } | null)?.message || "Request failed";

    const error = new Error(message) as Error & {
      status?: number;
      data?: unknown;
    };

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data as T;
}