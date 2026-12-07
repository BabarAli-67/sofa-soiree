"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, MessageCircle, Sparkles, Square, X } from "lucide-react";
import { BUSINESS, whatsappLink } from "@/lib/business";
import { closeConcierge, conciergeStore, openConcierge, useConcierge, useMediaQuery, useRevealed } from "@/lib/store";
import { getLenis } from "@/lib/scroll";
import { SofaMark } from "@/components/brand/logo";
import { WhatsAppIcon } from "@/components/ui/icons";
import { RichText, plainText } from "./rich-text";

type ChatMsg = { id: number; role: "user" | "assistant"; content: string; pending?: boolean; error?: boolean };

const WELCOME =
  "Welcome to **Sofa Soirée**! I'm your 24/7 home furniture concierge. Ask me about beds, sofas, dining sets and tables: prices, custom sizes, fabric and wood finishes, delivery, or how to find our Johar Town showroom.";

const CHIPS = [
  { label: "Bed prices", text: "What do your beds and bed sets cost?" },
  { label: "Sofas & L-shapes", text: "What are your sofa set and L-shape prices?" },
  { label: "Dining sets", text: "Which dining sets do you have, and what do they cost?" },
  { label: "Chairs & coffee tables", text: "Which lounge chairs and coffee tables do you have?" },
  { label: "Fabrics & wood finishes", text: "What fabric and wood finish options do you have?" },
  { label: "Delivery & lead time", text: "How long does custom furniture take to make and deliver?" },
  { label: "Timings & location", text: "Where is the showroom and what are your timings?" },
];

const SPRING = { type: "spring", stiffness: 380, damping: 32 } as const;

/** The Soirée Concierge — floating 24/7 AI sales assistant (Gemini, with an offline demo brain). */
export function Concierge() {
  const { open } = useConcierge();
  const revealed = useRevealed();
  const isMobile = useMediaQuery("(max-width: 639px)");

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"gemini" | "demo" | null>(null);
  const [teaser, setTeaser] = useState(false);
  const [announce, setAnnounce] = useState("");

  const msgsRef = useRef<ChatMsg[]>([]);
  const idRef = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const stick = useRef(true);

  const commit = useCallback((next: ChatMsg[]) => {
    msgsRef.current = next;
    setMessages(next);
  }, []);
  const patch = useCallback(
    (id: number, fn: (m: ChatMsg) => ChatMsg) => commit(msgsRef.current.map((m) => (m.id === id ? fn(m) : m))),
    [commit],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 1500);
      if (!text) return;
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      const user: ChatMsg = { id: idRef.current++, role: "user", content: text };
      const reply: ChatMsg = { id: idRef.current++, role: "assistant", content: "", pending: true };
      const history = [...msgsRef.current.filter((m) => !m.error && m.content), user].slice(-20);
      commit([...msgsRef.current.map((m) => (m.pending ? { ...m, pending: false } : m)), user, reply]);
      setInput("");
      if (inputRef.current) inputRef.current.style.height = "";
      setBusy(true);
      stick.current = true;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
          signal: ctrl.signal,
        });
        const m = res.headers.get("x-concierge-mode");
        if (m === "gemini" || m === "demo") setMode(m);
        if (!res.ok || !res.body) {
          const msg =
            res.status === 429
              ? await res.text()
              : `I couldn't reach the concierge just now. The team can help directly on [WhatsApp](${whatsappLink()}) or at **${BUSINESS.phoneDisplay}**.`;
          patch(reply.id, (r) => ({ ...r, content: msg, error: true }));
          return;
        }
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) patch(reply.id, (r) => ({ ...r, content: r.content + value }));
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          patch(reply.id, (r) => (r.content ? r : { ...r, content: "_Stopped._", error: true }));
        } else {
          patch(reply.id, (r) => ({
            ...r,
            error: true,
            content: `${r.content ? `${r.content}\n\n` : ""}_Connection lost._ You can reach the team on [WhatsApp](${whatsappLink()}).`,
          }));
        }
      } finally {
        patch(reply.id, (r) => ({ ...r, pending: false }));
        if (abortRef.current === ctrl) {
          abortRef.current = null;
          setBusy(false);
        }
        const done = msgsRef.current.find((x) => x.id === reply.id);
        if (done?.content) setAnnounce(plainText(done.content));
      }
    },
    [commit, patch],
  );

  const stop = () => abortRef.current?.abort();

  const close = useCallback(() => {
    closeConcierge();
    window.setTimeout(() => launcherRef.current?.focus({ preventScroll: true }), 50);
  }, []);

  // Drafts from elsewhere on the page ("Ask the concierge" buttons).
  useEffect(() => {
    let last = conciergeStore.get().draft?.nonce ?? 0;
    const unsubscribe = conciergeStore.subscribe(() => {
      const d = conciergeStore.get().draft;
      if (!d || d.nonce === last) return;
      last = d.nonce;
      if (d.autoSend) void send(d.text);
      else setInput(d.text);
    });
    return () => {
      unsubscribe();
    };
  }, [send]);

  // Focus, Escape, mobile scroll lock.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (!isMobile) inputRef.current?.focus({ preventScroll: true });
    }, 320);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    let unlock: (() => void) | undefined;
    if (isMobile) {
      const lenis = getLenis();
      lenis?.stop();
      const prev = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden";
      unlock = () => {
        document.documentElement.style.overflow = prev;
        lenis?.start();
      };
    }
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      unlock?.();
    };
  }, [open, isMobile, close]);

  // Keep the newest message in view unless the reader scrolled up.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  // A gentle nudge after a while, once per session.
  useEffect(() => {
    if (!revealed || open) return;
    if (window.sessionStorage.getItem("ss:teaser")) return;
    const t = window.setTimeout(() => setTeaser(true), 9000);
    return () => window.clearTimeout(t);
  }, [revealed, open]);

  const dismissTeaser = () => {
    window.sessionStorage.setItem("ss:teaser", "1");
    setTeaser(false);
  };

  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content;
  const handoff = whatsappLink(
    lastUser ? `Hi Sofa Soirée! I was chatting with your website concierge about: "${lastUser.slice(0, 200)}"` : "Hi Sofa Soirée! I have a question about your furniture.",
  );
  const hasUser = messages.some((m) => m.role === "user");

  return (
    <>
      {/* launcher */}
      <motion.div
        initial={false}
        animate={revealed && !(open && isMobile) ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
        transition={{ ...SPRING, delay: revealed && !open ? 1.3 : 0 }}
        className="fixed right-4 bottom-[calc(max(12px,env(safe-area-inset-bottom))+72px)] z-[60] lg:right-6 lg:bottom-6"
        style={{ pointerEvents: revealed && !(open && isMobile) ? undefined : "none" }}
      >
        <button
          ref={launcherRef}
          type="button"
          onClick={() => {
            if (open) return close();
            dismissTeaser();
            openConcierge();
          }}
          aria-label={open ? "Close the concierge chat" : "Chat with the Soirée Concierge, online 24/7"}
          aria-expanded={open}
          aria-controls="concierge-panel"
          className="group relative grid size-[60px] place-items-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-forest-950 shadow-[0_18px_36px_-12px_rgb(223_199_99/0.7),inset_0_1px_0_rgb(255_255_255/0.5)] transition-transform hover:scale-105 active:scale-95"
        >
          {!open ? <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-gold-400/40 [animation-duration:2.6s]" /> : null}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={open ? "x" : "chat"}
              initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 60, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.25 }}
              className="relative"
            >
              {open ? <X className="size-6" /> : <MessageCircle className="size-6" strokeWidth={2} />}
            </motion.span>
          </AnimatePresence>
          {!open ? <span aria-hidden className="absolute top-0.5 right-0.5 size-3.5 rounded-full border-2 border-forest-950 bg-emerald-400" /> : null}
        </button>
      </motion.div>

      {/* teaser: its own fixed layer, inset from the edge and width-capped so it never clips */}
      <AnimatePresence>
        {teaser && revealed && !open ? (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={SPRING}
            className="fixed right-6 bottom-[calc(max(12px,env(safe-area-inset-bottom))+144px)] z-[70] w-[272px] max-w-[calc(100vw-3rem)] origin-bottom-right rounded-2xl bg-bone-50 p-4 pr-10 text-sm text-forest-950 shadow-[0_24px_48px_-16px_rgb(4_32_28/0.55)] ring-1 ring-forest-950/5 lg:bottom-24"
          >
            <button
              type="button"
              onClick={() => {
                dismissTeaser();
                openConcierge();
              }}
              className="block text-left"
            >
              <span className="block font-semibold">Need a price or a size?</span>
              <span className="mt-0.5 block text-forest-950/70">Ask our concierge, it&rsquo;s online 24/7.</span>
            </button>
            <button
              type="button"
              onClick={dismissTeaser}
              aria-label="Dismiss"
              className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full text-forest-950/50 hover:bg-forest-950/5 hover:text-forest-950"
            >
              <X className="size-4" />
            </button>
            {/* tail points at the launcher's centre (launcher sits at right-4 / lg:right-6) */}
            <span aria-hidden className="absolute -bottom-1.5 right-4 size-3 rotate-45 bg-bone-50 lg:right-6" />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* panel */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="concierge-panel"
            role="dialog"
            aria-modal={isMobile ? true : undefined}
            aria-labelledby="concierge-title"
            data-lenis-prevent
            initial={isMobile ? { y: "100%" } : { opacity: 0, y: 24, scale: 0.94 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={isMobile ? { type: "spring", stiffness: 320, damping: 34 } : SPRING}
            className="fixed inset-0 z-[80] flex origin-bottom-right flex-col overflow-hidden bg-forest-950 text-bone-100 sm:inset-auto sm:right-4 sm:bottom-[calc(max(12px,env(safe-area-inset-bottom))+144px)] sm:h-[min(620px,calc(100svh-180px))] sm:w-[400px] sm:rounded-[28px] sm:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)] sm:ring-1 sm:ring-gold-500/25 lg:right-6 lg:bottom-[100px] lg:h-[min(640px,calc(100svh-130px))]"
          >
            {/* header */}
            <div className="relative flex items-center gap-3 border-b border-bone-100/10 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-3.5 sm:pt-4">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-70"
                style={{ background: "radial-gradient(120% 140% at 0% 0%, rgb(223 199 99 / 0.14), transparent 55%)" }}
              />
              <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-forest-800 ring-1 ring-gold-500/40">
                <SofaMark className="h-4 w-auto text-gold-400" strokeWidth={34} />
                <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-forest-950 bg-emerald-400" />
              </span>
              <div className="relative min-w-0 flex-1">
                <p id="concierge-title" className="font-display text-[19px] leading-tight text-bone-50">
                  Soirée Concierge
                </p>
                <p className="flex items-center gap-2 text-xs text-bone-200/65">
                  Online 24/7
                  {mode ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                        mode === "gemini" ? "bg-gold-500/15 text-gold-300" : "bg-bone-50/10 text-bone-200"
                      }`}
                      title={mode === "gemini" ? "Answers powered by Google Gemini" : "Demo mode: add GEMINI_API_KEY for live AI answers"}
                    >
                      {mode === "gemini" ? <Sparkles className="size-3" /> : null}
                      {mode === "gemini" ? "Gemini AI" : "Demo mode"}
                    </span>
                  ) : null}
                </p>
              </div>
              <a
                href={handoff}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Continue on WhatsApp"
                className="relative grid size-10 place-items-center rounded-full text-bone-200 transition hover:bg-bone-50/10 hover:text-bone-50"
              >
                <WhatsAppIcon className="size-[18px]" />
              </a>
              <button
                type="button"
                onClick={close}
                aria-label="Close chat"
                className="relative grid size-10 place-items-center rounded-full text-bone-200 transition hover:bg-bone-50/10 hover:text-bone-50"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* messages */}
            <div
              ref={scrollRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
              }}
              role="log"
              aria-label="Conversation"
              aria-busy={busy}
              className="no-scrollbar flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5"
            >
              <Bubble role="assistant">
                <RichText text={WELCOME} />
              </Bubble>

              {!hasUser ? (
                <div className="flex flex-wrap gap-2 pt-1 pl-1">
                  {CHIPS.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => void send(c.text)}
                      className="min-h-9 rounded-full bg-bone-50/[0.06] px-3.5 py-1.5 text-[13px] font-medium text-bone-100 ring-1 ring-gold-500/25 transition hover:bg-gold-500/15 hover:ring-gold-500/50"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {messages.map((m) =>
                m.role === "user" ? (
                  <Bubble key={m.id} role="user">
                    {m.content}
                  </Bubble>
                ) : (
                  <Bubble key={m.id} role="assistant" error={m.error}>
                    {m.content ? <RichText text={m.content} /> : <TypingDots />}
                    {m.pending && m.content ? <span aria-hidden className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-gold-400 align-middle" /> : null}
                  </Bubble>
                ),
              )}
            </div>

            <p className="sr-only" aria-live="polite">
              {announce}
            </p>

            {/* composer */}
            <div className="border-t border-bone-100/10 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!busy) void send(input);
                }}
                className="flex items-end gap-2 rounded-[22px] bg-bone-50/[0.06] p-1.5 ring-1 ring-bone-100/10 transition focus-within:ring-gold-500/50"
              >
                <label htmlFor="concierge-input" className="sr-only">
                  Message the concierge
                </label>
                <textarea
                  id="concierge-input"
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={1500}
                  placeholder="Ask about beds, sofas, dining, prices…"
                  onChange={(e) => {
                    setInput(e.target.value);
                    const el = e.target;
                    el.style.height = "";
                    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      if (!busy) void send(input);
                    }
                  }}
                  className="no-scrollbar max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-snug text-bone-50 placeholder:text-bone-200/40 focus:outline-none sm:text-[15px]"
                />
                {busy ? (
                  <button
                    type="button"
                    onClick={stop}
                    aria-label="Stop the reply"
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-bone-50/10 text-bone-50 transition hover:bg-bone-50/20"
                  >
                    <Square className="size-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-500 text-forest-950 transition hover:bg-gold-400 disabled:bg-bone-50/10 disabled:text-bone-200/40"
                  >
                    <ArrowUp className="size-5" strokeWidth={2.4} />
                  </button>
                )}
              </form>
              <p className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[11px] text-bone-200/45">
                <span>AI can make mistakes. Final quotes are confirmed by our team.</span>
                <a href={handoff} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold-300/90 hover:text-gold-300">
                  Continue on WhatsApp →
                </a>
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Bubble({ role, error, children }: { role: "user" | "assistant"; error?: boolean; children: React.ReactNode }) {
  if (role === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="ml-auto w-fit max-w-[85%] rounded-[18px] rounded-tr-[6px] bg-gold-500 px-4 py-2.5 text-[15px] leading-snug font-medium whitespace-pre-wrap text-forest-950"
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`w-fit max-w-[90%] rounded-[18px] rounded-tl-[6px] px-4 py-3 text-[14.5px] leading-relaxed text-bone-100 ring-1 ${
        error ? "bg-forest-900 ring-gold-500/30" : "bg-forest-850 ring-bone-100/5"
      }`}
    >
      {children}
    </motion.div>
  );
}

function TypingDots() {
  return (
    <span className="flex h-5 items-center gap-1" aria-label="The concierge is typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-bounce rounded-full bg-gold-400" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
