import { useEffect, useRef, useState, type FormEvent } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { ArrowUp, X } from "lucide-react";
import { Blink, type Mood } from "@/components/blink/Blink";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { ask, ChatError, safeHref, type Msg } from "@/lib/chat";
import { setScrollLocked } from "@/lib/smooth-scroll";
import "@/styles/chat.css";

/* One word each: the assistant's prompt has a full answer ready for them. */
const QUICK = [
  { label: "Tech stack", send: "stack" },
  { label: "Best work", send: "best" },
  { label: "Experience", send: "experience" },
  { label: "Backend", send: "backend" },
  { label: "Hire him?", send: "hire" },
];

const MARKDOWN: Components = {
  a: ({ href, children }) => {
    const url = safeHref(href);
    if (!url) return <>{children}</>;
    return <a href={url} {...(url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
  },
};

const ChatPanel = ({ onClose }: { onClose: () => void }) => {
  const [thread, setThread] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<string | null>(null); // null when nothing is on its way
  const [error, setError] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController>();
  useBackToClose(true, onClose);

  useEffect(() => {
    /* On touch screens this would throw the keyboard over the suggestions. */
    if (window.matchMedia("(hover: hover)").matches) input.current?.focus();
    const phone = window.matchMedia("(max-width: 559px)").matches;
    if (phone) { setScrollLocked(true); document.documentElement.style.overflow = "hidden"; }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      request.current?.abort();
      if (phone) { setScrollLocked(false); document.documentElement.style.overflow = ""; }
    };
  }, [onClose]);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [thread, answer, error]);

  useEffect(() => {
    if (mood !== "happy" && mood !== "oops") return;
    const t = setTimeout(() => setMood("idle"), 1800);
    return () => clearTimeout(t);
  }, [mood]);

  const send = async (text: string) => {
    if (!text.trim() || answer !== null) return;
    const next: Msg[] = [...thread, { role: "user", content: text.trim() }];
    setThread(next);
    setDraft("");
    setError(null);
    setAnswer("");
    setMood("dig");
    const controller = new AbortController();
    request.current = controller;
    let full = "";
    try {
      await ask(next, (soFar) => { full = soFar; setAnswer(soFar); }, controller.signal);
      setMood("happy");
    } catch (e) {
      if (controller.signal.aborted) return;
      setMood("oops");
      setError(e instanceof ChatError ? e.message : "I lost the connection. Check your network and ask again.");
    }
    /* Keep whatever arrived, even if the connection dropped halfway. */
    if (full) setThread([...next, { role: "assistant", content: full }]);
    setAnswer(null);
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(draft); };

  return (
    <div className="chat" data-world="paper" role="dialog" aria-label="Ask about Vansh">
      <div className="chat__head">
        <div className="chat__face"><Blink portrait mood={mood} /></div>
        <div>
          <p className="chat__title display">Ask mini me</p>
          <p className="chat__sub">An AI that knows Vansh’s work. It can get things wrong.</p>
        </div>
        <button onClick={onClose} aria-label="Close"><X size={22} /></button>
      </div>

      <div ref={log} className="chat__log" data-lenis-prevent aria-live="polite">
        <div className="said">Ask me anything about Vansh. One word is enough.</div>
        {thread.map((msg, i) =>
          msg.role === "user"
            ? <div key={i} className="said said--you">{msg.content}</div>
            : <div key={i} className="said"><ReactMarkdown components={MARKDOWN}>{msg.content}</ReactMarkdown></div>,
        )}
        {answer !== null && (
          <div className="said">
            {answer ? <ReactMarkdown components={MARKDOWN}>{answer}</ReactMarkdown> : <span className="caret" role="img" aria-label="Thinking" />}
          </div>
        )}
        {error && <div className="said said--oops" role="alert">{error}</div>}
        {thread.length === 0 && (
          <div className="chat__quick">
            {QUICK.map(({ label, send: word }) => <button key={word} className="chip" onClick={() => send(word)}>{label}</button>)}
          </div>
        )}
      </div>

      <form className="chat__form" onSubmit={onSubmit}>
        <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a question" aria-label="Your question" maxLength={500} enterKeyHint="send" autoComplete="off" />
        <button type="submit" disabled={!draft.trim() || answer !== null} aria-label="Send"><ArrowUp size={22} /></button>
      </form>
    </div>
  );
};

export default ChatPanel;
