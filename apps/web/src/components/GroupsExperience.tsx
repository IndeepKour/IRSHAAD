"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  MessageCircle,
  Plus,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import {
  apiFetch,
  getStoredUser,
  getToken,
  getWebSocketUrl,
  mediaUrl,
  type PublicUser,
} from "@/lib/api";

interface GroupMember {
  _id: string;
  name: string;
  username: string;
  avatar?: string | null;
}

interface ChatMessage {
  _id: string;
  group: string;
  sender: GroupMember;
  text: string;
  imageUrl?: string | null;
  createdAt: string;
}

interface Group {
  _id: string;
  name: string;
  description: string;
  owner: GroupMember;
  members: GroupMember[];
  memberCount: number;
  isMember: boolean;
  lastMessage?: ChatMessage | null;
  createdAt: string;
  updatedAt: string;
}

interface GroupsResponse {
  success: boolean;
  groups: Group[];
}

interface MessagesResponse {
  success: boolean;
  messages: ChatMessage[];
  hasMore: boolean;
}

const ACCENTS = [
  "bg-[#e8dcc4]",
  "bg-[#dde3d3]",
  "bg-[#e5dde8]",
  "bg-[#f0dfd5]",
  "bg-[#d9e1e6]",
  "bg-[#e9e2cd]",
];

function initialOf(name?: string) {
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}

function accentFor(id: string) {
  let total = 0;

  for (let i = 0; i < id.length; i += 1) {
    total += id.charCodeAt(i);
  }

  return ACCENTS[total % ACCENTS.length];
}

function previewOf(message?: ChatMessage | null) {
  if (!message) return "No messages yet";

  if (message.imageUrl) {
    return message.text ? `📷 ${message.text}` : "📷 Photo";
  }

  return message.text || "No messages yet";
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(iso: string) {
  const date = new Date(iso);
  const today = new Date();

  if (date.toDateString() === today.toDateString()) return "Today";

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the image"));
    reader.readAsDataURL(file);
  });
}

export default function GroupsExperience() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [groups, setGroups] = useState<Group[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groupsError, setGroupsError] = useState("");

  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [chatError, setChatError] = useState("");

  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [newGroup, setNewGroup] = useState({ name: "", description: "" });

  const [wsStatus, setWsStatus] = useState<"connecting" | "online" | "offline">(
    "connecting"
  );

  const wsRef = useRef<WebSocket | null>(null);
  const activeGroupRef = useRef<string | null>(null);
  const groupsRef = useRef<Group[]>([]);
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stickToBottomRef = useRef(true);

  // --------------------------------
  // SESSION
  // --------------------------------
  useEffect(() => {
    setToken(getToken());
    setUser(getStoredUser());
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  useEffect(() => {
    activeGroupRef.current = activeGroupId;
  }, [activeGroupId]);

  // --------------------------------
  // GROUP LIST
  // --------------------------------
  const refreshGroups = useCallback(async () => {
    if (!token) return [] as Group[];

    try {
      const data = await apiFetch<GroupsResponse>("/groups", {}, true);
      const next = data.groups ?? [];

      groupsRef.current = next;
      setGroups(next);
      setGroupsError("");

      return next;
    } catch (error) {
      setGroupsError(
        error instanceof Error ? error.message : "Could not load groups"
      );

      return [] as Group[];
    } finally {
      setLoadingGroups(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    setLoadingGroups(true);
    refreshGroups();
  }, [token, refreshGroups]);

  // --------------------------------
  // OPEN A GROUP + LOAD ITS HISTORY
  // --------------------------------
  const openGroup = useCallback(async (groupId: string) => {
    const previous = activeGroupRef.current;

    if (previous && previous !== groupId) {
      const socket = wsRef.current;

      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "leave", groupId: previous }));
      }
    }

    activeGroupRef.current = groupId;
    setActiveGroupId(groupId);
    setMessages([]);
    setHasMore(false);
    setChatError("");
    setLoadingMessages(true);
    stickToBottomRef.current = true;

    const group = groupsRef.current.find((item) => item._id === groupId);

    try {
      if (group?.isMember) {
        const data = await apiFetch<MessagesResponse>(
          `/groups/${groupId}/messages?limit=50`,
          {},
          true
        );

        setMessages(data.messages ?? []);
        setHasMore(Boolean(data.hasMore));
      }
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not load messages"
      );
    } finally {
      setLoadingMessages(false);
    }

    const socket = wsRef.current;

    if (socket?.readyState === WebSocket.OPEN && group?.isMember) {
      socket.send(JSON.stringify({ type: "join", groupId }));
    }
  }, []);

  // Open the first joined group automatically on desktop.
  useEffect(() => {
    if (activeGroupId || groups.length === 0) return;

    const first = groups.find((group) => group.isMember) ?? groups[0];

    if (first) {
      void openGroup(first._id);
    }
  }, [groups, activeGroupId, openGroup]);

  // --------------------------------
  // WEBSOCKET
  // --------------------------------
  useEffect(() => {
    if (!token) return;

    let disposed = false;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let socket: WebSocket | null = null;

    const connect = () => {
      if (disposed) return;

      setWsStatus("connecting");
      socket = new WebSocket(getWebSocketUrl(token));
      wsRef.current = socket;

      socket.onopen = () => {
        setWsStatus("online");

        const groupId = activeGroupRef.current;
        const group = groupsRef.current.find((item) => item._id === groupId);

        if (groupId && group?.isMember) {
          socket?.send(JSON.stringify({ type: "join", groupId }));
        }
      };

      socket.onmessage = (event) => {
        let data: {
          type?: string;
          message?: ChatMessage | string;
          groupId?: string;
          messageText?: string;
        };

        try {
          data = JSON.parse(String(event.data));
        } catch {
          return;
        }

        if (data.type === "message" && data.message && typeof data.message === "object") {
          const incoming = data.message as ChatMessage;

          if (String(incoming.group) === activeGroupRef.current) {
            setMessages((prev) =>
              prev.some((message) => message._id === incoming._id)
                ? prev
                : [...prev, incoming]
            );
          }

          setGroups((prev) =>
            prev.map((group) =>
              group._id === String(incoming.group)
                ? { ...group, lastMessage: incoming }
                : group
            )
          );
        }

        if (data.type === "groups:changed") {
          void refreshGroups();
        }

        if (data.type === "error") {
          const text =
            typeof data.message === "string" ? data.message : data.messageText;

          setChatError(text || "Something went wrong");
        }
      };

      socket.onclose = () => {
        if (disposed) return;

        wsRef.current = null;
        setWsStatus("offline");
        retry = setTimeout(connect, 2500);
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connect();

    return () => {
      disposed = true;

      if (retry) clearTimeout(retry);

      socket?.close();
      wsRef.current = null;
    };
  }, [token, refreshGroups]);

  // --------------------------------
  // SCROLLING
  // --------------------------------
  useEffect(() => {
    const element = messageListRef.current;

    if (!element || !stickToBottomRef.current) return;

    element.scrollTop = element.scrollHeight;
  }, [messages, activeGroupId, loadingMessages]);

  const handleMessageScroll = () => {
    const element = messageListRef.current;

    if (!element) return;

    stickToBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < 120;
  };

  // --------------------------------
  // OLDER MESSAGES
  // --------------------------------
  const loadOlderMessages = async () => {
    if (!activeGroupId || messages.length === 0 || loadingOlder) return;

    setLoadingOlder(true);

    try {
      const before = messages[0].createdAt;

      const data = await apiFetch<MessagesResponse>(
        `/groups/${activeGroupId}/messages?limit=50&before=${encodeURIComponent(
          before
        )}`,
        {},
        true
      );

      setMessages((prev) => [...(data.messages ?? []), ...prev]);
      setHasMore(Boolean(data.hasMore));
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not load older messages"
      );
    } finally {
      setLoadingOlder(false);
    }
  };

  // --------------------------------
  // SEND A MESSAGE
  // --------------------------------
  const sendText = async () => {
    const text = draft.trim();

    if (!text || !activeGroupId || sending) return;

    setChatError("");
    setSending(true);
    stickToBottomRef.current = true;

    const socket = wsRef.current;

    try {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "message",
            groupId: activeGroupId,
            text,
          })
        );

        setDraft("");
      } else {
        const data = await apiFetch<{ success: boolean; message: ChatMessage }>(
          `/groups/${activeGroupId}/messages`,
          {
            method: "POST",
            body: JSON.stringify({ text }),
          },
          true
        );

        setMessages((prev) =>
          prev.some((message) => message._id === data.message._id)
            ? prev
            : [...prev, data.message]
        );

        setDraft("");
      }
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not send your message"
      );
    } finally {
      setSending(false);
    }
  };

  // --------------------------------
  // SHARE AN IMAGE
  // --------------------------------
  const shareImage = async (file: File) => {
    if (!activeGroupId || uploading) return;

    if (!file.type.startsWith("image/")) {
      setChatError("Please choose an image file");
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      setChatError("Images must be smaller than 6 MB");
      return;
    }

    setUploading(true);
    setChatError("");
    stickToBottomRef.current = true;

    try {
      const dataUrl = await readFileAsDataUrl(file);

      const upload = await apiFetch<{ success: boolean; url: string }>(
        "/groups/upload",
        {
          method: "POST",
          body: JSON.stringify({ image: dataUrl }),
        },
        true
      );

      const text = draft.trim();
      const socket = wsRef.current;

      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "message",
            groupId: activeGroupId,
            text,
            imageUrl: upload.url,
          })
        );
      } else {
        const data = await apiFetch<{ success: boolean; message: ChatMessage }>(
          `/groups/${activeGroupId}/messages`,
          {
            method: "POST",
            body: JSON.stringify({ text, imageUrl: upload.url }),
          },
          true
        );

        setMessages((prev) =>
          prev.some((message) => message._id === data.message._id)
            ? prev
            : [...prev, data.message]
        );
      }

      setDraft("");
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not share the image"
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // --------------------------------
  // CREATE / JOIN / LEAVE / DELETE
  // --------------------------------
  const handleCreateGroup = async (event: React.FormEvent) => {
    event.preventDefault();

    const name = newGroup.name.trim();

    if (name.length < 2) {
      setCreateError("Give your group a name of at least 2 characters");
      return;
    }

    setCreating(true);
    setCreateError("");

    try {
      const data = await apiFetch<{ success: boolean; group: Group }>(
        "/groups",
        {
          method: "POST",
          body: JSON.stringify({
            name,
            description: newGroup.description.trim(),
          }),
        },
        true
      );

      await refreshGroups();
      setShowCreate(false);
      setNewGroup({ name: "", description: "" });
      await openGroup(data.group._id);
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : "Could not create the group"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (groupId: string) => {
    if (joiningId) return;

    setJoiningId(groupId);
    setChatError("");

    try {
      await apiFetch(`/groups/${groupId}/join`, { method: "POST" }, true);
      await refreshGroups();
      await openGroup(groupId);
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not join the group"
      );
    } finally {
      setJoiningId(null);
    }
  };

  const handleLeave = async (group: Group) => {
    if (!window.confirm(`Leave "${group.name}"?`)) return;

    try {
      await apiFetch(`/groups/${group._id}/leave`, { method: "POST" }, true);

      const socket = wsRef.current;

      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "leave", groupId: group._id }));
      }

      if (activeGroupRef.current === group._id) {
        activeGroupRef.current = null;
        setActiveGroupId(null);
        setMessages([]);
      }

      await refreshGroups();
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not leave the group"
      );
    }
  };

  const handleDelete = async (group: Group) => {
    if (
      !window.confirm(
        `Delete "${group.name}"? Every message and image in this group will be removed for everyone.`
      )
    ) {
      return;
    }

    try {
      await apiFetch(`/groups/${group._id}`, { method: "DELETE" }, true);

      if (activeGroupRef.current === group._id) {
        activeGroupRef.current = null;
        setActiveGroupId(null);
        setMessages([]);
      }

      await refreshGroups();
    } catch (error) {
      setChatError(
        error instanceof Error ? error.message : "Could not delete the group"
      );
    }
  };

  // --------------------------------
  // DERIVED
  // --------------------------------
  const activeGroup =
    groups.find((group) => group._id === activeGroupId) ?? null;

  const currentUserId = user?.id || user?._id || "";

  const isOwner = Boolean(
    activeGroup && String(activeGroup.owner?._id) === currentUserId
  );

  // --------------------------------
  // RENDER
  // --------------------------------
  return (
    <main className="min-h-screen bg-[#f8f4ed] text-[#3f3229]">
      <Sidebar />

      <section className="min-h-screen px-4 pb-10 pt-6 sm:px-6 md:ml-[80px] md:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* HEADER */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.4em] text-[#91867d]">
                <Users size={13} />
                Community
              </p>

              <h1 className="font-serif text-5xl leading-[0.92] tracking-tight md:text-6xl">
                Meeting
                <br />
                <span className="italic text-[#81736a]">grounds.</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#7d7066]">
                Gather around a shared feeling. Create a circle, invite the
                people who understand, and keep every conversation saved.
              </p>
            </div>

            {token && (
              <button
                type="button"
                onClick={() => {
                  setCreateError("");
                  setShowCreate(true);
                }}
                className="flex items-center gap-2 rounded-full bg-[#4b3b32] px-5 py-3 text-sm text-[#f8f1e8] shadow-[0_10px_28px_rgba(75,59,50,0.22)] transition hover:-translate-y-0.5 hover:bg-[#5c493e]"
              >
                <Plus size={17} />
                New group
              </button>
            )}
          </div>

          {/* AUTH NOT CHECKED YET */}
          {!authChecked && (
            <div className="flex min-h-[320px] items-center justify-center">
              <p className="font-serif text-xl text-[#91867d]">
                Finding your circles...
              </p>
            </div>
          )}

          {/* LOGGED OUT */}
          {authChecked && (!token || !user) && (
            <div className="mx-auto max-w-xl rounded-[30px] border border-[#ddd2c6] bg-[#fdfaf5] px-8 py-12 text-center shadow-[0_20px_60px_rgba(70,50,35,0.07)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eee4d8] text-[#6b5748]">
                <LogIn size={28} strokeWidth={1.6} />
              </div>

              <h2 className="mt-6 font-serif text-3xl">
                Sign in to join the circle.
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#81766d]">
                Group chats are tied to your IRSHAAD account so your history
                stays with you — even after you log out.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login"
                  className="rounded-full bg-[#4b3b32] px-6 py-3 text-sm text-[#f8f1e8] transition hover:bg-[#5c493e]"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="rounded-full border border-[#cfc2b5] px-6 py-3 text-sm text-[#4b3b32] transition hover:bg-[#f1e9df]"
                >
                  Create an account
                </Link>
              </div>
            </div>
          )}

          {/* GROUPS + CHAT */}
          {authChecked && token && user && (
            <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">

              {/* GROUP LIST */}
              <aside
                className={`${
                  activeGroupId ? "hidden lg:flex" : "flex"
                } min-h-0 flex-col rounded-[28px] border border-[#ddd2c6] bg-[#f0e8de] p-3 lg:h-[calc(100vh-220px)] lg:min-h-[560px]`}
              >
                <div className="flex items-center justify-between px-2 pb-3 pt-1">
                  <p className="text-[10px] uppercase tracking-[0.32em] text-[#91867d]">
                    Groups
                  </p>

                  <span className="rounded-full bg-white/60 px-2.5 py-1 text-[10px] text-[#7d7066]">
                    {groups.length}
                  </span>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                  {loadingGroups &&
                    [1, 2, 3, 4].map((item) => (
                      <div
                        key={item}
                        className="animate-pulse rounded-[22px] bg-white/60 p-4"
                      >
                        <div className="h-10 w-10 rounded-full bg-[#e2d7ca]" />
                        <div className="mt-4 h-3 w-28 rounded-full bg-[#e2d7ca]" />
                        <div className="mt-2 h-2 w-40 rounded-full bg-[#ebe2d6]" />
                      </div>
                    ))}

                  {!loadingGroups && groupsError && (
                    <div className="rounded-[22px] border border-dashed border-[#c9b8a8] p-5 text-center">
                      <p className="text-xs leading-6 text-[#8b6a5a]">
                        {groupsError}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setLoadingGroups(true);
                          void refreshGroups();
                        }}
                        className="mt-3 rounded-full bg-[#4b3b32] px-4 py-2 text-[11px] text-[#f8f1e8]"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                  {!loadingGroups && !groupsError && groups.length === 0 && (
                    <div className="rounded-[22px] border border-dashed border-[#c9b8a8] p-6 text-center">
                      <MessageCircle
                        size={22}
                        className="mx-auto text-[#a49384]"
                      />

                      <p className="mt-3 font-serif text-lg text-[#4b3b32]">
                        No circles yet.
                      </p>

                      <p className="mt-2 text-[11px] leading-5 text-[#8b7b6d]">
                        Create the first group and give a feeling somewhere to
                        live.
                      </p>
                    </div>
                  )}

                  {!loadingGroups &&
                    !groupsError &&
                    groups.map((group) => {
                      const isActive = group._id === activeGroupId;

                      return (
                        <div
                          key={group._id}
                          role="button"
                          tabIndex={0}
                          onClick={() => void openGroup(group._id)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              void openGroup(group._id);
                            }
                          }}
                          className={`cursor-pointer rounded-[22px] border p-4 transition-all duration-200 ${
                            isActive
                              ? "border-[#4b3b32]/30 bg-white shadow-[0_12px_30px_rgba(70,50,35,0.08)]"
                              : "border-transparent bg-white/55 hover:bg-white/85"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-lg text-[#4b3b32] ${accentFor(
                                group._id
                              )}`}
                            >
                              {initialOf(group.name)}
                            </div>

                            <span className="flex items-center gap-1 rounded-full bg-[#efe8de] px-2 py-1 text-[10px] text-[#7c6d60]">
                              <Users size={11} />
                              {group.memberCount}
                            </span>
                          </div>

                          <p className="mt-3 truncate font-serif text-lg leading-tight text-[#3f3229]">
                            {group.name}
                          </p>

                          <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-[#91867d]">
                            {group.description ||
                              "A quiet corner for shared words."}
                          </p>

                          <div className="mt-3 flex items-center justify-between gap-2 text-[10px] text-[#91867d]">
                            <span className="truncate">
                              {previewOf(group.lastMessage)}
                            </span>

                            {group.isMember ? (
                              <span className="flex shrink-0 items-center gap-1 text-[#5f7355]">
                                <Check size={11} />
                                Joined
                              </span>
                            ) : (
                              <span className="shrink-0 text-[#8a5b4a]">
                                Join
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </aside>

              {/* CHAT PANEL */}
              <section
                className={`${
                  activeGroupId ? "flex" : "hidden lg:flex"
                } min-h-0 flex-col overflow-hidden rounded-[28px] border border-[#ddd2c6] bg-[#fcf9f4] lg:h-[calc(100vh-220px)] lg:min-h-[560px]`}
              >
                {!activeGroup && (
                  <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eee4d8] text-[#7b6656]">
                      <MessageCircle size={28} strokeWidth={1.6} />
                    </div>

                    <h2 className="mt-5 font-serif text-2xl text-[#4b3b32]">
                      Pick a circle.
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-7 text-[#8b7b6d]">
                      Choose a group from the left to read its history and join
                      the conversation.
                    </p>
                  </div>
                )}

                {activeGroup && (
                  <>
                    {/* CHAT HEADER */}
                    <header className="flex items-center justify-between gap-3 border-b border-[#e7ddd2] px-4 py-3 md:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            activeGroupRef.current = null;
                            setActiveGroupId(null);
                            setMessages([]);
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6f5f51] transition hover:bg-[#efe6db] lg:hidden"
                          aria-label="Back to groups"
                        >
                          <ArrowLeft size={18} />
                        </button>

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-serif text-lg text-[#4b3b32] ${accentFor(
                            activeGroup._id
                          )}`}
                        >
                          {initialOf(activeGroup.name)}
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate font-serif text-lg leading-tight text-[#3f3229]">
                            {activeGroup.name}
                          </h2>

                          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#91867d]">
                            <span
                              className={`inline-block h-1.5 w-1.5 rounded-full ${
                                wsStatus === "online"
                                  ? "bg-[#6f8f5f]"
                                  : wsStatus === "connecting"
                                    ? "bg-[#c7a55e]"
                                    : "bg-[#bd7a6c]"
                              }`}
                            />
                            {activeGroup.memberCount}{" "}
                            {activeGroup.memberCount === 1
                              ? "member"
                              : "members"}
                            <span className="text-[#c3b7ab]">·</span>
                            {wsStatus === "online"
                              ? "live"
                              : wsStatus === "connecting"
                                ? "connecting..."
                                : "reconnecting..."}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(activeGroup)}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[#9b7a6b] transition hover:bg-[#f3e2dc] hover:text-[#8a4f3f]"
                            title="Delete group"
                            aria-label="Delete group"
                          >
                            <Trash2 size={17} strokeWidth={1.7} />
                          </button>
                        )}

                        {activeGroup.isMember && !isOwner && (
                          <button
                            type="button"
                            onClick={() => void handleLeave(activeGroup)}
                            className="flex h-9 w-9 items-center justify-center rounded-full text-[#7d7066] transition hover:bg-[#efe6db]"
                            title="Leave group"
                            aria-label="Leave group"
                          >
                            <LogOut size={17} strokeWidth={1.7} />
                          </button>
                        )}
                      </div>
                    </header>

                    {!activeGroup.isMember ? (
                      /* JOIN PROMPT */
                      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                        <div
                          className={`flex h-20 w-20 items-center justify-center rounded-full font-serif text-3xl text-[#4b3b32] ${accentFor(
                            activeGroup._id
                          )}`}
                        >
                          {initialOf(activeGroup.name)}
                        </div>

                        <h3 className="mt-5 font-serif text-3xl text-[#4b3b32]">
                          Join {activeGroup.name}
                        </h3>

                        <p className="mt-3 max-w-md text-sm leading-7 text-[#8b7b6d]">
                          {activeGroup.description ||
                            "A small circle where words find each other."}
                        </p>

                        <p className="mt-2 text-[11px] text-[#a29589]">
                          {activeGroup.memberCount}{" "}
                          {activeGroup.memberCount === 1 ? "person is" : "people are"}{" "}
                          already here.
                        </p>

                        <button
                          type="button"
                          onClick={() => void handleJoin(activeGroup._id)}
                          disabled={joiningId === activeGroup._id}
                          className="mt-7 flex items-center gap-2 rounded-full bg-[#4b3b32] px-7 py-3 text-sm text-[#f8f1e8] transition hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {joiningId === activeGroup._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Users size={16} />
                          )}
                          Join group
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* MESSAGES */}
                        <div
                          ref={messageListRef}
                          onScroll={handleMessageScroll}
                          className="min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-5"
                        >
                          {hasMore && (
                            <div className="mb-5 flex justify-center">
                              <button
                                type="button"
                                onClick={() => void loadOlderMessages()}
                                disabled={loadingOlder}
                                className="flex items-center gap-2 rounded-full border border-[#ddd2c6] bg-white/70 px-4 py-2 text-[11px] text-[#7d7066] transition hover:bg-white disabled:opacity-60"
                              >
                                {loadingOlder && (
                                  <Loader2
                                    size={12}
                                    className="animate-spin"
                                  />
                                )}
                                Load older messages
                              </button>
                            </div>
                          )}

                          {loadingMessages && (
                            <div className="flex h-full items-center justify-center">
                              <Loader2
                                size={22}
                                className="animate-spin text-[#a49384]"
                              />
                            </div>
                          )}

                          {!loadingMessages && messages.length === 0 && (
                            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f0e7dc] text-[#9b8878]">
                                <MessageCircle size={24} strokeWidth={1.6} />
                              </div>

                              <p className="mt-4 font-serif text-xl text-[#4b3b32]">
                                The first word is yours.
                              </p>

                              <p className="mt-2 max-w-sm text-xs leading-6 text-[#91867d]">
                                Say hello, share a line, or send an image.
                                Everything here is saved for the group.
                              </p>
                            </div>
                          )}

                          {!loadingMessages &&
                            messages.map((message, index) => {
                              const previous = messages[index - 1];
                              const showDay =
                                !previous ||
                                new Date(previous.createdAt).toDateString() !==
                                  new Date(message.createdAt).toDateString();

                              const senderId = String(message.sender?._id || "");
                              const mine =
                                Boolean(currentUserId) &&
                                senderId === currentUserId;

                              return (
                                <Fragment key={message._id}>
                                  {showDay && (
                                    <div className="my-5 flex items-center gap-3">
                                      <span className="h-px flex-1 bg-[#e7ddd2]" />
                                      <span className="text-[9px] uppercase tracking-[0.25em] text-[#a29589]">
                                        {formatDay(message.createdAt)}
                                      </span>
                                      <span className="h-px flex-1 bg-[#e7ddd2]" />
                                    </div>
                                  )}

                                  <div
                                    className={`mb-3 flex items-end gap-2 ${
                                      mine ? "justify-end" : "justify-start"
                                    }`}
                                  >
                                    {!mine && (
                                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e3d7c9] font-serif text-xs text-[#5a493c]">
                                        {initialOf(
                                          message.sender?.name ||
                                            message.sender?.username
                                        )}
                                      </div>
                                    )}

                                    <div
                                      className={`max-w-[82%] rounded-[20px] px-4 py-2.5 shadow-sm sm:max-w-[75%] ${
                                        mine
                                          ? "rounded-br-md bg-[#4b3b32] text-[#faf4ec]"
                                          : "rounded-bl-md border border-[#e8dfd4] bg-white text-[#3f3229]"
                                      }`}
                                    >
                                      {!mine && (
                                        <p
                                          className={`mb-1 text-[10px] font-medium ${
                                            mine
                                              ? "text-[#f8f1e8]/70"
                                              : "text-[#8a7665]"
                                          }`}
                                        >
                                          @{message.sender?.username}
                                        </p>
                                      )}

                                      {message.imageUrl && (
                                        <a
                                          href={mediaUrl(message.imageUrl)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="mb-2 block overflow-hidden rounded-[14px]"
                                        >
                                          <img
                                            src={mediaUrl(message.imageUrl)}
                                            alt={`Shared by ${
                                              message.sender?.name || "a member"
                                            }`}
                                            className="max-h-72 w-full max-w-[320px] object-cover"
                                            loading="lazy"
                                          />
                                        </a>
                                      )}

                                      {message.text && (
                                        <p className="whitespace-pre-line break-words text-[13.5px] leading-6">
                                          {message.text}
                                        </p>
                                      )}

                                      <p
                                        className={`mt-1 text-right text-[9px] ${
                                          mine
                                            ? "text-[#f8f1e8]/45"
                                            : "text-[#a29589]"
                                        }`}
                                      >
                                        {formatTime(message.createdAt)}
                                      </p>
                                    </div>
                                  </div>
                                </Fragment>
                              );
                            })}
                        </div>

                        {/* COMPOSER */}
                        <div className="border-t border-[#e7ddd2] bg-[#f7f1e9] px-3 py-3 sm:px-4">
                          {chatError && (
                            <p className="mb-2 rounded-xl bg-[#f6e4de] px-3 py-1.5 text-[11px] text-[#8a4f3f]">
                              {chatError}
                            </p>
                          )}

                          <div className="flex items-end gap-2 rounded-[22px] border border-[#ddd2c6] bg-white px-2 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition focus-within:border-[#b7a798]">
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              className="hidden"
                              onChange={(event) => {
                                const file = event.target.files?.[0];

                                if (file) void shareImage(file);
                              }}
                            />

                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading || sending}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#8a7665] transition hover:bg-[#f1e8de] hover:text-[#4b3b32] disabled:opacity-50"
                              title="Share an image"
                              aria-label="Share an image"
                            >
                              {uploading ? (
                                <Loader2 size={18} className="animate-spin" />
                              ) : (
                                <ImagePlus size={19} strokeWidth={1.8} />
                              )}
                            </button>

                            <input
                              type="text"
                              value={draft}
                              onChange={(event) => setDraft(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" && !event.shiftKey) {
                                  event.preventDefault();
                                  void sendText();
                                }
                              }}
                              placeholder="Write something for the circle..."
                              className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-[#3f3229] outline-none placeholder:text-[#a89a8d]"
                            />

                            <button
                              type="button"
                              onClick={() => void sendText()}
                              disabled={!draft.trim() || sending}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4b3b32] text-[#faf4ec] transition hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-35"
                              aria-label="Send message"
                            >
                              {sending ? (
                                <Loader2 size={17} className="animate-spin" />
                              ) : (
                                <Send size={17} strokeWidth={1.8} />
                              )}
                            </button>
                          </div>

                          <p className="mt-2 px-2 text-[9px] text-[#a29589]">
                            Messages stay in this group&apos;s history until the
                            group is deleted.
                          </p>
                        </div>
                      </>
                    )}
                  </>
                )}
              </section>
            </div>
          )}
        </div>
      </section>

      {/* CREATE GROUP MODAL */}
      {showCreate && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#2b211a]/45 px-4 backdrop-blur-sm"
          onClick={() => setShowCreate(false)}
        >
          <form
            onSubmit={handleCreateGroup}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-[30px] bg-[#fdfaf5] p-6 shadow-[0_30px_80px_rgba(40,28,20,0.3)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-[#91867d]">
                  New circle
                </p>

                <h2 className="mt-2 font-serif text-3xl text-[#3f3229]">
                  Start a group.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#8a7665] transition hover:bg-[#efe6db]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  Group name
                </label>

                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(event) =>
                    setNewGroup((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Raat ki baatein"
                  maxLength={60}
                  className="w-full rounded-2xl border border-[#ddd2c6] bg-white/60 px-4 py-3 text-sm text-[#3f3229] outline-none transition placeholder:text-[#a89a8d] focus:border-[#a99b90] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.25em] text-[#81766d]">
                  What is it for?
                </label>

                <textarea
                  value={newGroup.description}
                  onChange={(event) =>
                    setNewGroup((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  placeholder="For the night owls who think in poetry."
                  maxLength={300}
                  rows={3}
                  className="w-full resize-none rounded-2xl border border-[#ddd2c6] bg-white/60 px-4 py-3 text-sm leading-6 text-[#3f3229] outline-none transition placeholder:text-[#a89a8d] focus:border-[#a99b90] focus:bg-white"
                />
              </div>
            </div>

            {createError && (
              <p className="mt-4 rounded-xl bg-[#f6e4de] px-3 py-2 text-xs text-[#8a4f3f]">
                {createError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#4b3b32] px-5 py-3.5 text-sm text-[#f8f1e8] transition hover:bg-[#5c493e] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              {creating ? "Creating..." : "Create group"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
