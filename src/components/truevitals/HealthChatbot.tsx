import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, AlertTriangle, Bot, User } from "lucide-react";
import { AUTH_CHANGE_EVENT, getCurrentUser, type TrueVitalsUser } from "@/lib/auth";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  emergency?: boolean;
}

const QUICK_CHIPS = [
  "High fever & body ache",
  "Normal blood pressure range",
  "Tips to lower cholesterol",
];

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5 px-4">
      <div className="shrink-0 mt-0.5 w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white/70 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";

  if (isUser) {
    return (
      <div className="flex items-start gap-2.5 justify-end px-4">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-2.5 bg-blue-600 text-white text-sm leading-relaxed shadow-md">
          {msg.text}
        </div>
        <div className="shrink-0 mt-0.5 w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center">
          <User className="w-4 h-4 text-slate-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 px-4">
      <div
        className={`shrink-0 mt-0.5 w-7 h-7 rounded-full flex items-center justify-center ${
          msg.emergency ? "bg-red-600" : "bg-blue-600"
        }`}
      >
        {msg.emergency ? (
          <AlertTriangle className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
          msg.emergency
            ? "bg-red-50 border border-red-200 text-red-900"
            : "bg-white/70 backdrop-blur-sm text-slate-800"
        }`}
      >
        {msg.text}
      </div>
    </div>
  );
}

export default function HealthChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<TrueVitalsUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getCurrentUser());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: "user", text: trimmed };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const history = updated.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    try {
      const res = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply, emergency: data.emergency },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I couldn't reach the server. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/30 hover:bg-blue-700 hover:shadow-xl hover:scale-105 transition-all duration-200 cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" />
          Ask TrueVitals AI
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] h-[560px] flex flex-col rounded-2xl border border-white/30 bg-white/60 backdrop-blur-xl shadow-2xl shadow-blue-900/15 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-blue-600 to-blue-700">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm leading-tight">
                  TrueVitals AI
                </p>
                <p className="text-blue-100 text-xs">Health Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto py-4 space-y-3">
            {messages.length === 0 && !loading && (
              <div className="flex flex-col items-center justify-center h-full px-6 text-center gap-4">
                <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                  <Bot className="w-7 h-7 text-blue-600" />
                </div>
                <div>
                  <p className="text-slate-800 font-semibold text-sm">
                    {user ? `Welcome back, ${user.fullName.split(" ")[0]}` : "Welcome to TrueVitals AI"}
                  </p>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                    Ask about symptoms, vitals, or general health guidance. I'm
                    here to help!
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-1">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => sendMessage(chip)}
                      className="px-3 py-1.5 text-xs font-medium rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <MessageBubble key={i} msg={msg} />
            ))}
            {loading && <TypingIndicator />}
          </div>

          <div className="px-3 pb-3 pt-2 bg-white/50 backdrop-blur-sm border-t border-slate-200/60">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms..."
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 placeholder:text-slate-400 transition"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
