"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
}

interface Message {
  _id: string;
  conversationId: string;
  senderId: User | string;
  content: string;
  createdAt: string;
  readAt?: string;
  edited?: boolean;
  tempId?: string;
  reactions?: Record<string, number>;
  replyTo?: {
    _id: string;
    content: string;
    senderName: string;
  };
}

interface Conversation {
  _id: string;
  participants: User[];
  lastMessage?: string;
  lastMessageAt: string;
}

function getAuth() {
  if (typeof window === "undefined") return { token: null, userId: null };
  const token =
    localStorage.getItem("accessToken") || localStorage.getItem("token");
  const user = localStorage.getItem("user");
  const parsed = user ? JSON.parse(user) : null;
  return { token, userId: parsed?._id || parsed?.id || null };
}

const QUICK_EMOJIS = ["❤️", "😂", "😮", "👍"];

export default function ChatPage() {
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const searchTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState("");
  const [hoverMsgId, setHoverMsgId] = useState<string | null>(null);
  const [emojiPickerMsgId, setEmojiPickerMsgId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  useEffect(() => {
    const { token, userId } = getAuth();
    setToken(token);
    setUserId(userId);
  }, []);

  useEffect(() => {
    if (!userId) return;
    const socket = io(
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    );
    socketRef.current = socket;
    socket.emit("user:online", userId);
    socket.on("users:online", (list: string[]) => setOnlineUsers(list));
    socket.on(
      "user:status",
      ({ userId: uid, online }: { userId: string; online: boolean }) => {
        setOnlineUsers((prev) =>
          online ? [...prev, uid] : prev.filter((id) => id !== uid),
        );
      },
    );
    socket.on("message:received", (msg: Message) => {
      setMessages((prev) => {
        const exists = prev.find((m) => m.tempId && m.tempId === msg.tempId);
        if (exists) return prev.map((m) => (m.tempId === msg.tempId ? msg : m));
        return [...prev, msg];
      });
      setConversations((prev) =>
        prev.map((c) =>
          c._id === msg.conversationId ? { ...c, lastMessage: msg.content } : c,
        ),
      );
    });
    socket.on(
      "message:edited",
      ({
        messageId,
        content,
        edited,
      }: {
        messageId: string;
        content: string;
        edited: boolean;
      }) => {
        setMessages((prev) =>
          prev.map((m) =>
            m._id === messageId ? { ...m, content, edited } : m,
          ),
        );
      },
    );
    socket.on("message:deleted", ({ messageId }: { messageId: string }) => {
      setMessages((prev) => prev.filter((m) => m._id !== messageId));
    });
    socket.on(
      "message:reacted",
      ({
        messageId,
        reactions,
      }: {
        messageId: string;
        reactions: Record<string, number>;
      }) => {
        setMessages((prev) =>
          prev.map((m) => (m._id === messageId ? { ...m, reactions } : m)),
        );
      },
    );
    socket.on("typing:start", ({ userId: uid }: { userId: string }) => {
      setTypingUsers((prev) => (prev.includes(uid) ? prev : [...prev, uid]));
    });
    socket.on("typing:stop", ({ userId: uid }: { userId: string }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== uid));
    });
    socket.on("message:read", ({ messageId }: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, readAt: new Date().toISOString() } : m,
        ),
      );
    });
    return () => {
      socket.disconnect();
    };
  }, [userId]);

  useEffect(() => {
    if (!token) return;
    fetch("/api/conversations", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setConversations(
          Array.isArray(data.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [],
        );
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (!activeConv || !token) return;
    const socket = socketRef.current;
    if (socket) socket.emit("conversation:join", activeConv._id);
    fetch(`/api/conversations/${activeConv._id}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) =>
        setMessages(
          Array.isArray(data.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [],
        ),
      );
    return () => {
      if (socket) socket.emit("conversation:leave", activeConv._id);
    };
  }, [activeConv?._id, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const handler = () => {
      setEmojiPickerMsgId(null);
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, []);

  useEffect(() => {
    if (!searchQ.trim() || searchQ.length < 2) {
      setSearchResults([]);
      return;
    }
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/users/search?q=${encodeURIComponent(searchQ)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        setSearchResults(Array.isArray(data.data) ? data.data : []);
      } catch {
        setSearchResults([]);
      }
      setSearching(false);
    }, 400);
  }, [searchQ, token]);

  const startConversation = async (participantId: string) => {
    if (!token) return;
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ recipientId: participantId }),
      });
      const data = await res.json();
      const conv = data.data || data;
      setConversations((prev) =>
        prev.find((c) => c._id === conv._id) ? prev : [conv, ...prev],
      );
      setActiveConv(conv);
      setShowSearch(false);
      setSearchQ("");
      setSearchResults([]);
    } catch {}
  };

  const sendMessage = useCallback(() => {
    if (!input.trim() || !activeConv || !userId) return;
    const socket = socketRef.current;
    if (!socket) return;
    const tempId = `temp_${Date.now()}`;
    const newMsg: Message = {
      _id: tempId,
      conversationId: activeConv._id,
      senderId: userId,
      content: input.trim(),
      createdAt: new Date().toISOString(),
      tempId,
      ...(replyTo
        ? {
            replyTo: {
              _id: replyTo._id,
              content: replyTo.content,
              senderName:
                typeof replyTo.senderId === "string"
                  ? "User"
                  : `${(replyTo.senderId as User).firstName}`,
            },
          }
        : {}),
    };
    setMessages((prev) => [...prev, newMsg]);
    socket.emit("message:send", {
      conversationId: activeConv._id,
      senderId: userId,
      content: input.trim(),
      tempId,
      replyTo: replyTo
        ? {
            _id: replyTo._id,
            content: replyTo.content,
            senderName:
              typeof replyTo.senderId === "string"
                ? "User"
                : `${(replyTo.senderId as User).firstName}`,
          }
        : null,
    });
    setInput("");
    setReplyTo(null);
    socket.emit("typing:stop", { conversationId: activeConv._id, userId });
  }, [input, activeConv, userId, replyTo]);

  const handleTyping = (val: string) => {
    setInput(val);
    if (!activeConv || !userId) return;
    const socket = socketRef.current;
    if (!socket) return;
    socket.emit("typing:start", { conversationId: activeConv._id, userId });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing:stop", { conversationId: activeConv._id, userId });
    }, 1500);
  };

  const startEdit = (msg: Message) => {
    setEditingMsgId(msg._id);
    setEditInput(msg.content);
  };
  const submitEdit = () => {
    if (!editInput.trim() || !activeConv || !userId) return;
    socketRef.current?.emit("message:edit", {
      messageId: editingMsgId,
      conversationId: activeConv._id,
      content: editInput.trim(),
      userId,
    });
    setEditingMsgId(null);
    setEditInput("");
  };
  const deleteMessage = (messageId: string) => {
    if (!activeConv || !userId) return;
    socketRef.current?.emit("message:delete", {
      messageId,
      conversationId: activeConv._id,
      userId,
    });
  };
  const sendReaction = (messageId: string, emoji: string) => {
    if (!activeConv || !userId) return;
    socketRef.current?.emit("message:react", {
      messageId,
      conversationId: activeConv._id,
      userId,
      emoji,
    });
  };

  const getOtherUser = (conv: Conversation) => {
    if (!conv?.participants || !Array.isArray(conv.participants)) return null;
    return conv.participants.find((p) => p._id !== userId) || null;
  };
  const isOnline = (uid: string) => onlineUsers.includes(uid);
  const isMine = (msg: Message) => {
    const sid =
      typeof msg.senderId === "string"
        ? msg.senderId
        : (msg.senderId as User)?._id;
    return sid === userId;
  };
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div
      style={{
        display: "flex",
        height: "calc(100vh - 56px)",
        overflow: "hidden",
        backgroundColor: "#000",
      }}
    >
      {/* Left panel */}
      <div
        style={{
          width: "300px",
          flexShrink: 0,
          borderRight: "1px solid #1a1a1a",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid #1a1a1a",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            style={{
              color: "#fff",
              fontSize: "16px",
              fontWeight: 700,
              margin: 0,
            }}
          >
            Messages
          </h2>
          <button
            onClick={() => setShowSearch((s) => !s)}
            style={{
              background: showSearch ? "#F5E827" : "#111",
              border: "none",
              borderRadius: "8px",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: showSearch ? "#000" : "#888",
            }}
          >
            <svg
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </button>
        </div>

        {showSearch && (
          <div
            style={{ padding: "10px 12px", borderBottom: "1px solid #1a1a1a" }}
          >
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search by name or username..."
              style={{
                width: "100%",
                backgroundColor: "#0d0d0d",
                border: "1px solid #2a2a2a",
                borderRadius: "8px",
                padding: "8px 12px",
                color: "#fff",
                fontSize: "13px",
                outline: "none",
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
            />
            {searching && (
              <p
                style={{
                  color: "#444",
                  fontSize: "13px",
                  textAlign: "center",
                  margin: "8px 0 0",
                }}
              >
                Searching...
              </p>
            )}
            {!searching && searchResults.length > 0 && (
              <div
                style={{
                  marginTop: "8px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "2px",
                }}
              >
                {searchResults.map((u) => (
                  <div
                    key={u._id}
                    onClick={() => startConversation(u._id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8px 10px",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) =>
                      ((
                        e.currentTarget as HTMLDivElement
                      ).style.backgroundColor = "#111")
                    }
                    onMouseLeave={(e) =>
                      ((
                        e.currentTarget as HTMLDivElement
                      ).style.backgroundColor = "transparent")
                    }
                  >
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "50%",
                        backgroundColor: "#1a1a1a",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#fff",
                        overflow: "hidden",
                      }}
                    >
                      {u.avatar ? (
                        <img
                          src={u.avatar}
                          alt=""
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        (u.firstName?.[0] || "?").toUpperCase()
                      )}
                    </div>
                    <div>
                      <p
                        style={{
                          color: "#fff",
                          fontSize: "13px",
                          fontWeight: 600,
                          margin: 0,
                        }}
                      >
                        {u.firstName} {u.lastName}
                      </p>
                      <p style={{ color: "#555", fontSize: "12px", margin: 0 }}>
                        @{u.username}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!searching &&
              searchQ.length >= 2 &&
              searchResults.length === 0 && (
                <p
                  style={{
                    color: "#444",
                    fontSize: "13px",
                    textAlign: "center",
                    margin: "8px 0 0",
                  }}
                >
                  No users found
                </p>
              )}
          </div>
        )}

        <div style={{ flex: 1, overflowY: "auto" }}>
          {loading ? (
            <p
              style={{
                padding: "2rem",
                textAlign: "center",
                color: "#444",
                fontSize: "14px",
              }}
            >
              Loading...
            </p>
          ) : conversations.length === 0 ? (
            <p
              style={{
                padding: "2rem",
                textAlign: "center",
                color: "#444",
                fontSize: "14px",
              }}
            >
              No conversations yet
            </p>
          ) : (
            conversations.map((conv) => {
              const other = getOtherUser(conv);
              if (!other) return null;
              const active = activeConv?._id === conv._id;
              return (
                <div
                  key={conv._id}
                  onClick={() => setActiveConv(conv)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "12px 16px",
                    cursor: "pointer",
                    backgroundColor: active ? "#0d0d0d" : "transparent",
                    borderBottom: "1px solid #0a0a0a",
                  }}
                  onMouseEnter={(e) => {
                    if (!active)
                      (
                        e.currentTarget as HTMLDivElement
                      ).style.backgroundColor = "#080808";
                  }}
                  onMouseLeave={(e) => {
                    if (!active)
                      (
                        e.currentTarget as HTMLDivElement
                      ).style.backgroundColor = "transparent";
                  }}
                >
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div
                      style={{
                        width: "42px",
                        height: "42px",
                        borderRadius: "50%",
                        backgroundColor: "#1a1a1a",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#fff",
                        overflow: "hidden",
                      }}
                    >
                      {other.avatar ? (
                        <img
                          src={other.avatar}
                          alt=""
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        (other.firstName?.[0] || "?").toUpperCase()
                      )}
                    </div>
                    {isOnline(other._id) && (
                      <span
                        style={{
                          position: "absolute",
                          bottom: 1,
                          right: 1,
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          backgroundColor: "#22c55e",
                          border: "2px solid #000",
                        }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        color: "#fff",
                        fontSize: "14px",
                        fontWeight: 600,
                        margin: "0 0 2px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {other.firstName} {other.lastName}
                    </p>
                    <p
                      style={{
                        color: "#555",
                        fontSize: "12px",
                        margin: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {conv.lastMessage || "Say hello!"}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right panel */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {!activeConv ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#333",
            }}
          >
            <svg
              width="48"
              height="48"
              fill="none"
              stroke="#222"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
              style={{ marginBottom: "12px" }}
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <p style={{ fontSize: "14px", margin: 0 }}>Select a conversation</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            {(() => {
              const other = getOtherUser(activeConv);
              return (
                <div
                  style={{
                    padding: "12px 20px",
                    borderBottom: "1px solid #1a1a1a",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "#1a1a1a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#fff",
                      overflow: "hidden",
                    }}
                  >
                    {other?.avatar ? (
                      <img
                        src={other.avatar}
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      (other?.firstName?.[0] || "?").toUpperCase()
                    )}
                  </div>
                  <div>
                    <p
                      style={{
                        color: "#fff",
                        fontSize: "14px",
                        fontWeight: 600,
                        margin: 0,
                      }}
                    >
                      {other?.firstName} {other?.lastName}
                    </p>
                    <p
                      style={{
                        color: isOnline(other?._id || "") ? "#22c55e" : "#555",
                        fontSize: "12px",
                        margin: 0,
                      }}
                    >
                      {isOnline(other?._id || "") ? "Online" : "Offline"}
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              {messages.map((msg) => {
                const mine = isMine(msg);
                return (
                  <div
                    key={msg._id}
                    style={{
                      display: "flex",
                      justifyContent: mine ? "flex-end" : "flex-start",
                      marginBottom: "2px",
                      position: "relative",
                    }}
                    onMouseEnter={() => setHoverMsgId(msg._id)}
                    onMouseLeave={() => setHoverMsgId(null)}
                  >
                    <div style={{ maxWidth: "65%", position: "relative" }}>
                      {editingMsgId === msg._id ? (
                        <div style={{ display: "flex", gap: "6px" }}>
                          <input
                            autoFocus
                            value={editInput}
                            onChange={(e) => setEditInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitEdit();
                              if (e.key === "Escape") {
                                setEditingMsgId(null);
                                setEditInput("");
                              }
                            }}
                            style={{
                              flex: 1,
                              backgroundColor: "#1a1a1a",
                              border: "1px solid #F5E827",
                              borderRadius: "12px",
                              padding: "8px 12px",
                              color: "#fff",
                              fontSize: "14px",
                              outline: "none",
                              fontFamily: "inherit",
                            }}
                          />
                          <button
                            onClick={submitEdit}
                            style={{
                              backgroundColor: "#F5E827",
                              color: "#000",
                              border: "none",
                              borderRadius: "8px",
                              padding: "0 12px",
                              cursor: "pointer",
                              fontWeight: 700,
                              fontSize: "12px",
                            }}
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingMsgId(null);
                              setEditInput("");
                            }}
                            style={{
                              backgroundColor: "#111",
                              color: "#888",
                              border: "1px solid #222",
                              borderRadius: "8px",
                              padding: "0 10px",
                              cursor: "pointer",
                              fontSize: "12px",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ) : (
                        <div>
                          {msg.replyTo && (
                            <div
                              style={{
                                backgroundColor: mine
                                  ? "rgba(0,0,0,0.2)"
                                  : "#111",
                                borderLeft: "3px solid #F5E827",
                                borderRadius: "8px 8px 0 0",
                                padding: "6px 10px",
                                marginBottom: "-4px",
                              }}
                            >
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "11px",
                                  color: "#F5E827",
                                  fontWeight: 600,
                                }}
                              >
                                {msg.replyTo.senderName}
                              </p>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "12px",
                                  color: "#888",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  maxWidth: "200px",
                                }}
                              >
                                {msg.replyTo.content}
                              </p>
                            </div>
                          )}

                          <div
                            style={{
                              backgroundColor: mine ? "#F5E827" : "#1a1a1a",
                              color: mine ? "#000" : "#fff",
                              borderRadius: msg.replyTo
                                ? mine
                                  ? "0 18px 4px 18px"
                                  : "18px 0 18px 4px"
                                : mine
                                  ? "18px 18px 4px 18px"
                                  : "18px 18px 18px 4px",
                              padding: "10px 14px",
                              fontSize: "14px",
                              lineHeight: 1.5,
                            }}
                          >
                            <p style={{ margin: 0 }}>{msg.content}</p>
                            {msg.edited && (
                              <p
                                style={{
                                  margin: "2px 0 0",
                                  fontSize: "10px",
                                  opacity: 0.5,
                                  textAlign: "right",
                                }}
                              >
                                edited
                              </p>
                            )}
                            {mine && msg.readAt && (
                              <p
                                style={{
                                  margin: "2px 0 0",
                                  fontSize: "10px",
                                  opacity: 0.5,
                                  textAlign: "right",
                                }}
                              >
                                ✓✓
                              </p>
                            )}
                          </div>

                          {hoverMsgId === msg._id && (
                            <p
                              style={{
                                margin: "3px 0 0",
                                fontSize: "10px",
                                color: "#444",
                                textAlign: mine ? "right" : "left",
                              }}
                            >
                              {formatTime(msg.createdAt)}
                            </p>
                          )}

                          {msg.reactions &&
                            Object.keys(msg.reactions).length > 0 && (
                              <div
                                style={{
                                  display: "flex",
                                  gap: "4px",
                                  flexWrap: "wrap",
                                  marginTop: "4px",
                                  justifyContent: mine
                                    ? "flex-end"
                                    : "flex-start",
                                }}
                              >
                                {Object.entries(msg.reactions).map(
                                  ([emoji, count]) => (
                                    <button
                                      key={emoji}
                                      onClick={() =>
                                        sendReaction(msg._id, emoji)
                                      }
                                      style={{
                                        backgroundColor: "#1a1a1a",
                                        border: "1px solid #2a2a2a",
                                        borderRadius: "10px",
                                        padding: "2px 7px",
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        color: "#fff",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "3px",
                                      }}
                                    >
                                      {emoji}{" "}
                                      <span
                                        style={{
                                          fontSize: "11px",
                                          color: "#888",
                                        }}
                                      >
                                        {count as number}
                                      </span>
                                    </button>
                                  ),
                                )}
                              </div>
                            )}

                          {/* Action bar */}
                          {hoverMsgId === msg._id &&
                            editingMsgId !== msg._id && (
                              <div
                                style={{
                                  position: "absolute",
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                  ...(mine
                                    ? { right: "calc(100% + 6px)" }
                                    : { left: "calc(100% + 6px)" }),
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "2px",
                                  backgroundColor: "#111",
                                  border: "1px solid #1a1a1a",
                                  borderRadius: "20px",
                                  padding: "4px 6px",
                                  zIndex: 10,
                                }}
                              >
                                {/* Emoji icon */}
                                <div style={{ position: "relative" }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEmojiPickerMsgId(
                                        emojiPickerMsgId === msg._id
                                          ? null
                                          : msg._id,
                                      );
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      color: "#555",
                                      padding: "4px",
                                      display: "flex",
                                      alignItems: "center",
                                      borderRadius: "6px",
                                    }}
                                    onMouseEnter={(e) =>
                                      (e.currentTarget.style.color = "#fff")
                                    }
                                    onMouseLeave={(e) =>
                                      (e.currentTarget.style.color = "#555")
                                    }
                                  >
                                    <svg
                                      width="16"
                                      height="16"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle cx="12" cy="12" r="10" />
                                      <path d="M8 13s1.5 2 4 2 4-2 4-2" />
                                      <line x1="9" y1="9" x2="9.01" y2="9" />
                                      <line x1="15" y1="9" x2="15.01" y2="9" />
                                    </svg>
                                  </button>

                                  {emojiPickerMsgId === msg._id && (
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      style={{
                                        position: "absolute",
                                        top: "calc(100% + 6px)",
                                        ...(mine ? { right: 0 } : { left: 0 }),
                                        backgroundColor: "#111",
                                        border: "1px solid #222",
                                        borderRadius: "24px",
                                        padding: "4px 8px",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "2px",
                                        zIndex: 50,
                                        boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      {["❤️", "😂", "😮", "👍"].map((emoji) => (
                                        <button
                                          key={emoji}
                                          onClick={() => {
                                            sendReaction(msg._id, emoji);
                                            setEmojiPickerMsgId(null);
                                          }}
                                          style={{
                                            background: "none",
                                            border: "none",
                                            cursor: "pointer",
                                            fontSize: "18px",
                                            padding: "4px",
                                            borderRadius: "6px",
                                            transition: "transform 0.1s",
                                          }}
                                          onMouseEnter={(e) =>
                                            (e.currentTarget.style.transform =
                                              "scale(1.3)")
                                          }
                                          onMouseLeave={(e) =>
                                            (e.currentTarget.style.transform =
                                              "scale(1)")
                                          }
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                      <div
                                        style={{
                                          width: "1px",
                                          height: "20px",
                                          backgroundColor: "#333",
                                          margin: "0 2px",
                                        }}
                                      />
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setEmojiPickerMsgId(
                                            `full_${msg._id}`,
                                          );
                                        }}
                                        style={{
                                          background: "none",
                                          border: "none",
                                          cursor: "pointer",
                                          color: "#888",
                                          padding: "4px 6px",
                                          fontSize: "16px",
                                          fontWeight: 700,
                                          borderRadius: "6px",
                                        }}
                                        onMouseEnter={(e) =>
                                          (e.currentTarget.style.color = "#fff")
                                        }
                                        onMouseLeave={(e) =>
                                          (e.currentTarget.style.color = "#888")
                                        }
                                      >
                                        +
                                      </button>
                                    </div>
                                  )}

                                  {emojiPickerMsgId === `full_${msg._id}` && (
                                    <div
                                      onClick={(e) => e.stopPropagation()}
                                      style={{
                                        position: "absolute",
                                        top: "calc(100% + 6px)",
                                        ...(mine ? { right: 0 } : { left: 0 }),
                                        zIndex: 50,
                                      }}
                                    >
                                      <Picker
                                        data={data}
                                        onEmojiSelect={(emoji: {
                                          native: string;
                                        }) => {
                                          sendReaction(msg._id, emoji.native);
                                          setEmojiPickerMsgId(null);
                                        }}
                                        theme="dark"
                                        previewPosition="none"
                                        skinTonePosition="none"
                                        searchPosition="top"
                                        perLine={8}
                                        maxFrequentRows={2}
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* Reply */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setReplyTo(msg);
                                  }}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: "#555",
                                    padding: "4px",
                                    display: "flex",
                                    alignItems: "center",
                                    borderRadius: "6px",
                                  }}
                                  onMouseEnter={(e) =>
                                    (e.currentTarget.style.color = "#fff")
                                  }
                                  onMouseLeave={(e) =>
                                    (e.currentTarget.style.color = "#555")
                                  }
                                >
                                  <svg
                                    width="15"
                                    height="15"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                  >
                                    <polyline points="9 17 4 12 9 7" />
                                    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
                                  </svg>
                                </button>

                                {mine && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      startEdit(msg);
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      color: "#555",
                                      padding: "4px",
                                      display: "flex",
                                      alignItems: "center",
                                      borderRadius: "6px",
                                    }}
                                    onMouseEnter={(e) =>
                                      (e.currentTarget.style.color = "#fff")
                                    }
                                    onMouseLeave={(e) =>
                                      (e.currentTarget.style.color = "#555")
                                    }
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                  </button>
                                )}

                                {mine && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteMessage(msg._id);
                                    }}
                                    style={{
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                      color: "#555",
                                      padding: "4px",
                                      display: "flex",
                                      alignItems: "center",
                                      borderRadius: "6px",
                                    }}
                                    onMouseEnter={(e) =>
                                      (e.currentTarget.style.color = "#ef4444")
                                    }
                                    onMouseLeave={(e) =>
                                      (e.currentTarget.style.color = "#555")
                                    }
                                  >
                                    <svg
                                      width="15"
                                      height="15"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      viewBox="0 0 24 24"
                                    >
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                      <path d="M10 11v6M14 11v6" />
                                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {typingUsers.length > 0 && (
                <div style={{ display: "flex", justifyContent: "flex-start" }}>
                  <div
                    style={{
                      backgroundColor: "#1a1a1a",
                      borderRadius: "18px",
                      padding: "12px 16px",
                      display: "flex",
                      gap: "4px",
                      alignItems: "center",
                    }}
                  >
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor: "#555",
                          display: "inline-block",
                          animation: `bounce 1s ${i * 0.2}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply preview bar */}
            {replyTo && (
              <div
                style={{
                  padding: "8px 16px",
                  borderTop: "1px solid #1a1a1a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "#080808",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <div
                    style={{
                      width: "3px",
                      height: "32px",
                      backgroundColor: "#F5E827",
                      borderRadius: "2px",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        color: "#F5E827",
                        fontWeight: 600,
                      }}
                    >
                      {typeof replyTo.senderId === "string"
                        ? "User"
                        : `${(replyTo.senderId as User).firstName}`}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12px",
                        color: "#666",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "300px",
                      }}
                    >
                      {replyTo.content}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setReplyTo(null)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#555",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            )}

            {/* Input */}
            <div
              style={{
                padding: "12px 16px",
                borderTop: "1px solid #1a1a1a",
                display: "flex",
                gap: "10px",
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              <input
                value={input}
                onChange={(e) => handleTyping(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={replyTo ? "Reply..." : "Message..."}
                style={{
                  flex: 1,
                  backgroundColor: "#0d0d0d",
                  border: "1px solid #1a1a1a",
                  borderRadius: "24px",
                  padding: "10px 16px",
                  color: "#fff",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                style={{
                  backgroundColor: input.trim() ? "#F5E827" : "#111",
                  color: input.trim() ? "#000" : "#333",
                  border: "none",
                  borderRadius: "50%",
                  width: "40px",
                  height: "40px",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: input.trim() ? "pointer" : "default",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes bounce { 0%, 60%, 100% { transform: translateY(0) } 30% { transform: translateY(-6px) } }
      `}</style>
    </div>
  );
}
