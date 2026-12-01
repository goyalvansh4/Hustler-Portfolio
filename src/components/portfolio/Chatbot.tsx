import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Send, X, Loader2, RotateCcw } from "lucide-react";
import { MascotFace, MascotScene } from "./Mascot";
import { preloadMascot, type Mood } from "@/lib/mascot";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { useVisitorRole } from "@/lib/visitor";
import type { Components } from "react-markdown";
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
    "Hey, I'm Vansh's AI twin. Ask me anything — one word is enough.",
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-vansh`;

/* Model output decides hrefs, so never trust them as-is. A bare
   "labs.godevelopers.space" is a *relative* path to the browser — it
   resolved to /labs.godevelopers.space on this site and opened the 404.
   Domains get https://, mail/phone/http(s) pass, anything else is text. */
const safeHref = (raw?: string) => {
  const href = (raw ?? "").trim();
  if (/^(https?:|mailto:)/i.test(href)) return href;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(href)) return `https://${href}`;
  return null;
};
const MD_COMPONENTS: Components = {
  a: ({ href, children }) => {
    const url = safeHref(href);
    if (!url) return <>{children}</>;
    const external = url.startsWith("http");
    return (
      <a href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
};

/* The nudge speaks to whoever the welcome screen said is visiting. */
const NUDGE = {
  recruiter: "Ask me about his experience",
  client: "Got a project? Ask me",
  developer: "Ask me about the stack",
  explorer: "Psst — ask me anything",
} as const;

/* Rotating status so a slow answer feels like work, not a hang. */
const THINKING = ["Checking my notes…", "Opening the repo…", "Asking past me…", "Typing it up…"];
const ThinkingLine = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % THINKING.length), 1300);
    return () => clearInterval(id);
  }, []);
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={i}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="text-[13px] text-muted-foreground"
      >
        {THINKING[i]}
      </motion.span>
    </AnimatePresence>
  );
};

export const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const role = useVisitorRole();
  /* Phone back gesture closes the chat instead of leaving the site. */
  useBackToClose(open, () => setOpen(false));
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [loading, setLoading] = useState(false);
  const [nudge, setNudge] = useState(false);
  /* The mascot's mood: codes while it thinks, skates when it answers,
     sits down when something breaks. */
  const [mood, setMood] = useState<Mood>("idle");
  const moodTimer = useRef<ReturnType<typeof setTimeout>>();
  const flashMood = (m: Mood, ms: number) => {
    clearTimeout(moodTimer.current);
    setMood(m);
    moodTimer.current = setTimeout(() => setMood("idle"), ms);
  };
  useEffect(() => () => clearTimeout(moodTimer.current), []);

  /* Warm the image cache before anyone opens the panel. */
  useEffect(() => {
    const t = setTimeout(preloadMascot, 3000);
    return () => clearTimeout(t);
  }, []);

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
    clearTimeout(moodTimer.current);
    setMood("thinking");
    let failed = false;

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
        /* The greeting is UI, not conversation — and the server only
           keeps the last 12 turns anyway. */
        body: JSON.stringify({
          messages: next
            .filter((m) => m !== GREETING)
            .slice(-12)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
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
        /* `finally` still runs after this return — it reads `failed`. */
        failed = true;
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
      failed = true;
    } finally {
      setLoading(false);
      if (failed) flashMood("oops", 2600);
      else flashMood("happy", 1800);
    }
  };

  const isEmpty = messages.length <= 1;

  return (
    <>
      {/* ---------- Launcher: the mascot himself ---------- */}
      <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-3">
        <AnimatePresence>
          {nudge && !open && (
            <motion.button
              initial={{ opacity: 0, x: 12, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 12, scale: 0.94 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setOpen(true)}
              className="relative flex min-h-[44px] items-center rounded-2xl rounded-br-md border border-border-strong bg-surface-1/95 backdrop-blur-xl px-4 shadow-lg-1 text-[13.5px] font-medium text-foreground hover:border-primary/40"
            >
              {NUDGE[role ?? "explorer"]}
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.3, type: "spring", stiffness: 220, damping: 18 }}
          whileHover={{ scale: 1.06, rotate: -4 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen((v) => !v)}
          onPointerEnter={preloadMascot}
          className="relative grid place-items-center rounded-full bg-gradient-primary p-[2.5px] shadow-glow-primary-lg"
          style={{ height: 58, width: 58 }}
          aria-label={open ? "Close assistant" : "Ask Vansh's AI twin"}
          aria-expanded={open}
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="x"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="grid h-full w-full place-items-center rounded-full bg-gradient-primary text-primary-foreground"
              >
                <X size={20} />
              </motion.span>
            ) : (
              <motion.span
                key="face"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, y: [0, -2, 0] }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ y: { duration: 2.6, repeat: Infinity, ease: "easeInOut" }, default: { duration: 0.2 } }}
                className="block h-full w-full"
              >
                <MascotFace size={53} className="ring-2 ring-background" />
              </motion.span>
            )}
          </AnimatePresence>
          {!open && (
            <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-emerald-400" aria-hidden />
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
              aria-label="Vansh's AI twin"
            >
              {/* Header — the mascot tile changes with his mood */}
              <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
                <MascotScene mood={mood} className="h-12 w-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-tight">Vansh's AI twin</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted-faint" aria-live="polite">
                    <span className={cn("h-1.5 w-1.5 rounded-full", mood === "oops" ? "bg-destructive" : "bg-emerald-400")} />
                    {mood === "thinking" ? "typing…" : mood === "happy" ? "nailed it" : mood === "oops" ? "hit a snag" : "online"}
                  </p>
                </div>
                {!isEmpty && (
                  <button
                    onClick={() => { setMessages([GREETING]); setMood("idle"); }}
                    className="grid h-10 w-10 place-items-center rounded-lg text-muted-faint transition-colors hover:bg-surface-2/70 hover:text-foreground"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw size={14} />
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
                      className={cn("flex items-end gap-2", m.role === "user" ? "justify-end" : "justify-start")}
                    >
                      {m.role === "assistant" && <MascotFace size={26} />}
                      <div
                        className={cn(
                          "max-w-[85%] px-3.5 py-2.5 text-[14px] leading-[1.6]",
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
                            <ReactMarkdown components={MD_COMPONENTS}>{m.content}</ReactMarkdown>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap">{m.content}</p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {loading && !messages[messages.length - 1]?.content && (
                  <div className="flex items-end gap-2">
                    <MascotFace size={26} />
                    <div className="flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-border/60 bg-surface-2/70 px-3.5 py-3">
                      <span className="flex gap-1" aria-hidden>
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="h-1.5 w-1.5 rounded-full bg-primary"
                            animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 0.7, repeat: Infinity, delay: d * 0.12 }}
                          />
                        ))}
                      </span>
                      <ThinkingLine />
                    </div>
                  </div>
                )}

                {isEmpty && (
                  <div className="pt-1">
                    <p className="mb-2.5 label text-muted-faint">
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
                          className="inline-flex min-h-[40px] items-center rounded-full border border-border/70 bg-surface-2/50 px-3.5 text-[13px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary"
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
                  maxLength={600}
                  placeholder="Ask anything — even one word"
                  className="flex-1 rounded-full border border-border/70 bg-surface-3/60 px-4 py-2.5 text-[13.5px] outline-none transition-colors placeholder:text-muted-faint focus:border-primary/40"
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
