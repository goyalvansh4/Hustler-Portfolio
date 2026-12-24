/* Talking to the assistant (supabase/functions/chat-vansh). No React in here, so
   the parsing can be tested on its own. */

export type Msg = { role: "user" | "assistant"; content: string };

const ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-vansh`;
const HISTORY = 12; // the server keeps no more than this

/** An error whose message is written for the visitor. */
export class ChatError extends Error {}

const problem = (status: number) =>
  status === 429
    ? "That’s a lot of questions at once. Give me a few minutes."
    : "I can’t answer right now. Email Vansh and he’ll reply himself.";

/** Yields text as it arrives from an OpenAI-style event stream. */
export async function* readDeltas(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    const lines = (rest + decoder.decode(value, { stream: true })).split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return;
      let text: string | undefined;
      try { text = JSON.parse(data).choices?.[0]?.delta?.content; } catch { /* a keep-alive or a broken line */ }
      if (text) yield text;
    }
  }
}

/** Sends the thread and calls `onText` with the answer so far. */
export const ask = async (thread: Msg[], onText: (soFar: string) => void, signal: AbortSignal) => {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
    body: JSON.stringify({ messages: thread.slice(-HISTORY) }),
    signal,
  });
  if (!response.ok || !response.body) throw new ChatError(problem(response.status));
  let soFar = "";
  for await (const text of readDeltas(response.body)) onText((soFar += text));
  if (!soFar) throw new ChatError(problem(0));
};

/** The model writes the links, so they are not trusted. A bare domain would be a
    relative path on this site, so it gets https://; anything that is not a web
    or mail address stays plain text. */
export const safeHref = (raw?: string) => {
  const href = (raw ?? "").trim();
  if (/^(https?:|mailto:)/i.test(href)) return href;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(href)) return `https://${href}`;
  return null;
};
