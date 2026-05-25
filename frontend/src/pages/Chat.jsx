import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Chat() {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const bottomRef = useRef();

  // Load chat history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get("/chat/");
        if (res.data.messages?.length > 0) {
          setMessages(
            res.data.messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          );
        } else {
          // Default greeting
          setMessages([
            {
              role: "assistant",
              content:
                "Hi! I'm your AI career assistant. I can help you improve your CV, prepare for interviews, find jobs in South Africa, and suggest free courses. What would you like help with today?",
            },
          ]);
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
        setMessages([
          {
            role: "assistant",
            content:
              "Hi! I'm your AI career assistant. How can I help you today?",
          },
        ]);
      } finally {
        setLoadingHistory(false);
      }
    };
    loadHistory();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/chat/", { messages: updatedMessages });
      setMessages([
        ...updatedMessages,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch (err) {
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestions = [
    "Review my CV and suggest improvements",
    "How do I prepare for a job interview?",
    "What jobs are in demand in South Africa?",
    "Suggest free online courses for data entry",
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#f7f8fc",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: 220,
          background: "#1a1a2e",
          color: "#fff",
          padding: 24,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>Career Assistant</h2>
        <p style={{ fontSize: 11, color: "#a0aec0", marginBottom: 32 }}>
          {user?.email}
        </p>
        <nav style={{ flex: 1 }}>
          {[
            { label: "CV Builder", path: "/cv-builder" },
            { label: "Chat", path: "/chat" },
            { label: "Courses", path: "/courses" },
            { label: "Jobs", path: "/jobs" },
          ].map((item) => (
            <a
              key={item.path}
              href={item.path}
              style={{
                display: "block",
                padding: "10px 14px",
                borderRadius: 6,
                marginBottom: 4,
                color: item.path === "/chat" ? "#fff" : "#a0aec0",
                background: item.path === "/chat" ? "#2d3748" : "transparent",
                fontSize: 13,
                fontWeight: item.path === "/chat" ? 600 : 400,
                textDecoration: "none",
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          onClick={logout}
          style={{
            background: "none",
            border: "none",
            color: "#a0aec0",
            cursor: "pointer",
            fontSize: 12,
            textAlign: "left",
            padding: 0,
          }}
        >
          Log out
        </button>
      </div>

      {/* Chat area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          maxWidth: 760,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e2e8f0",
            background: "#fff",
          }}
        >
          <h1 style={{ fontSize: 18, margin: 0, color: "#1a1a2e" }}>
            AI Career Assistant
          </h1>
          <p style={{ fontSize: 12, color: "#888", margin: "4px 0 0" }}>
            Powered by Gemini · Ask me anything about your career
          </p>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {loadingHistory ? (
            <div style={{ textAlign: "center", color: "#aaa", fontSize: 13 }}>
              Loading chat history...
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent:
                      msg.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  {msg.role === "assistant" && (
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "#1a1a2e",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 14,
                        flexShrink: 0,
                        marginRight: 10,
                        marginTop: 4,
                      }}
                    >
                      AI
                    </div>
                  )}
                  <div
                    style={{
                      maxWidth: "72%",
                      padding: "12px 16px",
                      borderRadius:
                        msg.role === "user"
                          ? "18px 18px 4px 18px"
                          : "18px 18px 18px 4px",
                      background: msg.role === "user" ? "#1a1a2e" : "#fff",
                      color: msg.role === "user" ? "#fff" : "#2d3748",
                      fontSize: 14,
                      lineHeight: 1.6,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "#1a1a2e",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                      flexShrink: 0,
                    }}
                  >
                    AI
                  </div>
                  <div
                    style={{
                      padding: "12px 16px",
                      background: "#fff",
                      borderRadius: "18px 18px 18px 4px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                      display: "flex",
                      gap: 4,
                      alignItems: "center",
                    }}
                  >
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#a0aec0",
                          animation: "bounce 1.2s infinite",
                          animationDelay: `${i * 0.2}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions (only when just greeting) */}
              {messages.length === 1 && !loading && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginTop: 8,
                  }}
                >
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInput(s);
                      }}
                      style={{
                        padding: "8px 14px",
                        background: "#fff",
                        border: "1px solid #e2e8f0",
                        borderRadius: 20,
                        fontSize: 12,
                        cursor: "pointer",
                        color: "#4a5568",
                        transition: "all 0.15s",
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e2e8f0",
            background: "#fff",
            display: "flex",
            gap: 12,
            alignItems: "flex-end",
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your CV, interviews, jobs in SA..."
            rows={1}
            style={{
              flex: 1,
              padding: "12px 16px",
              border: "1px solid #e2e8f0",
              borderRadius: 24,
              fontSize: 14,
              fontFamily: "inherit",
              resize: "none",
              outline: "none",
              lineHeight: 1.5,
              maxHeight: 120,
              overflowY: "auto",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            style={{
              padding: "12px 20px",
              background: !input.trim() || loading ? "#e2e8f0" : "#1a1a2e",
              color: !input.trim() || loading ? "#aaa" : "#fff",
              border: "none",
              borderRadius: 24,
              fontSize: 14,
              fontWeight: 600,
              cursor: !input.trim() || loading ? "not-allowed" : "pointer",
              flexShrink: 0,
              transition: "all 0.15s",
            }}
          >
            Send
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
