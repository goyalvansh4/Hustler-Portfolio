import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Sparkles, Send, X, Loader2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

type Msg = { role: "user" | "assistant"; content: string };

/* Short prompts, grouped. These map 1:1 to the playbook in the system
   prompt — so a one-word tap returns a specific, strong answer. */
const QUICK_PROMPTS = [
  { label: "Tech stack",  send: "stack" },
  { label: "Best work",   send: "best" },
  { label: "Backend",     send: "backend" },
  { label: "Frontend",    send: "frontend" },
  { label: "Experience",  send: "experience" },
  { label: "Hire him?",   send: "hire" },
];

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hey — I'm **Hustler-AI**. I know Vansh's work inside out.\n\nTap a chip or ask anything. Short questions work fine — try `stack`, `backend`, or `hire`.",
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-vansh`;

export const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [loading, setLoading] = useState(false);
  const [nudge, setNudge] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  /* One-time nudge so the assistant gets noticed without nagging */
  useEffect(() => {
    const t = setTimeout(() => setNudge(true), 6000);
    const t2 = setTimeout(() => setNudge(false), 13000);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (open) {
      setNudge(false);
      setTimeout(() => inputRef.current?.focus(), 260);
    }
  }, [open]);

  /* Escape closes — expected behaviour for any overlay */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    setInput("");

    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setLoading(true);

    let soFar = "";
    const upsert = (chunk: string) => {
      soFar += chunk;
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: soFar };
        return copy;
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })) }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        if (resp.status === 429) {
          toast({ title: "Slow down", description: "Rate limit reached — try again shortly." });
        } else if (resp.status === 402) {
          toast({ title: "AI credits exhausted", description: "Reach out to Vansh directly.", variant: "destructive" });
        } else {
          toast({ title: "Something went wrong", description: err.error || "Try again.", variant: "destructive" });
        }
        /* Drop the empty assistant bubble so the thread stays clean */
        setMessages(next);
        setLoading(false);
        return;
      }
      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let done = false;

      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });

        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || !line.trim()) continue;
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") { done = true; break; }
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsert(content);
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Network error", description: "Could not reach the assistant.", variant: "destructive" });
      setMessages(next);
    } finally {
      setLoading(false);
    }
  };

  const isEmpty = messages.length <= 1;

  return (
    <>
      {/* ---------- Launcher ---------- */}
      <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-3">
        <AnimatePresence>
          {nudge && !open && (
            <motion.button
              initial={{ opacity: 0, x: 12, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 12, scale: 0.94 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setOpen(true)}
              className="hidden sm:flex items-center gap-2 rounded-full border border-border-strong bg-surface-1/90 backdrop-blur-xl px-4 py-2.5 shadow-lg-1 text-[13px] text-foreground/85 hover:border-primary/40 transition-colors"
            >
              Ask me about Vansh
              <span className="font-mono text-[10px] text-muted-foreground/50">AI</span>
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 220, damping: 18 }}
          onClick={() => setOpen((v) => !v)}
          className="relative grid h-13 w-13 place-items-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow-primary-lg transition-transform duration-200 hover:scale-105 active:scale-95"
          style={{ height: 54, width: 54 }}
          aria-label={open ? "Close assistant" : "Open assistant"}
          aria-expanded={open}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "x" : "spark"}
              initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              className="block"
            >
              {open ? <X size={20} /> : <Sparkles size={20} />}
            </motion.span>
          </AnimatePresence>
          {!open && (
            <span className="absolute inset-0 rounded-full border border-primary/40 animate-breathe pointer-events-none" />
          )}
        </motion.button>
      </div>

      {/* ---------- Panel ---------- */}
      <AnimatePresence>
        {open && (
          <>
            {/* Mobile scrim only — on desktop the page stays interactive */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[55] bg-background/70 backdrop-blur-sm sm:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "fixed z-[58] flex flex-col overflow-hidden rounded-2xl border border-border-strong shadow-xl-1",
                "inset-x-3 bottom-[5.75rem] max-h-[72svh]",
                "sm:inset-auto sm:right-5 sm:bottom-[5.75rem] sm:w-[26rem] sm:h-[34rem] sm:max-h-[75svh]"
              )}
              style={{ background: "hsl(222 24% 5.5% / 0.97)", backdropFilter: "blur(20px)" }}
              role="dialog"
              aria-label="Hustler-AI assistant"
            >
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5">
                <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-primary shadow-glow-primary">
                  <Sparkles size={14} className="text-primary-foreground" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold leading-tight">Hustler-AI</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    trained on Vansh's work
                  </p>
                </div>
                {!isEmpty && (
                  <button
                    onClick={() => setMessages([GREETING])}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground/60 transition-colors hover:bg-surface-2/70 hover:text-foreground"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw size={13} />
                  </button>
                )}
              </div>

              {/* Thread */}
              <div ref={scrollRef} data-lenis-prevent className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
                {messages.map((m, i) => {
                  if (m.role === "assistant" && !m.content) return null;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[88%] px-3.5 py-2.5 text-[13.5px] leading-[1.65]",
                          m.role === "user"
                            ? "rounded-2xl rounded-br-md bg-gradient-primary font-medium text-primary-foreground"
                            : "rounded-2xl rounded-bl-md border border-border/60 bg-surface-2/70 text-foreground/90"
                        )}
                      >
                        {m.role === "assistant" ? (
                          <div
                            className="prose prose-sm prose-invert max-w-none
                                       prose-p:my-1.5 prose-p:leading-[1.65]
                                       prose-strong:text-primary prose-strong:font-semibold
                                       prose-ul:my-2 prose-ul:pl-4 prose-li:my-0.5
                                       prose-code:rounded prose-code:bg-surface-3 prose-code:px-1 prose-code:py-0.5
                                       prose-code:text-primary prose-code:before:content-none prose-code:after:content-none
                                       prose-a:text-primary prose-a:underline-offset-2"
                          >
                            <ReactMarkdown>{m.content}</ReactMarkdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{m.content}</p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {loading && !messages[messages.length - 1]?.content && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-border/60 bg-surface-2/70 px-3.5 py-3">
                      <Loader2 size={12} className="animate-spin text-primary" />
                      <span className="font-mono text-[11px] text-muted-foreground">thinking…</span>
                    </div>
                  </div>
                )}

                {isEmpty && (
                  <div className="pt-1">
                    <p className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground/45">
                      Try one
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_PROMPTS.map((q, i) => (
                        <motion.button
                          key={q.send}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.05 + i * 0.04 }}
                          onClick={() => send(q.send)}
                          className="rounded-full border border-border/70 bg-surface-2/50 px-3 py-1.5 text-[12px] text-muted-foreground transition-all duration-200 hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary"
                        >
                          {q.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => { e.preventDefault(); send(); }}
                className="flex items-center gap-2 border-t border-border/60 p-3"
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything — even one word"
                  className="flex-1 rounded-full border border-border/70 bg-surface-3/60 px-4 py-2.5 text-[13.5px] outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary/40"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow-primary transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:scale-100"
                  aria-label="Send message"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
