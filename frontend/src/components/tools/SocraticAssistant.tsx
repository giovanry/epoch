"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";
import {
  askSocraticTutor,
  type SocraticContextPayload,
  type SocraticMessage,
} from "@/lib/groqClient";
import { resolveModuleSlug } from "@/data/curriculum";
import { CloseMark } from "@/lib/icons";
import { MarkdownMath } from "@/components/reading/MarkdownMath";
import { MODAL_SURFACE, SPRING_CRISP } from "@/lib/motion";

export const SocraticAssistant: React.FC = () => {
  const pathname = usePathname();
  const { dict, locale } = useTranslation();
  const isOpen = useEpochStore((s) => s.isAssistantOpen);
  const setOpen = useEpochStore((s) => s.setAssistantOpen);
  const groqApiKey = useEpochStore((s) => s.groqApiKey);
  const groqModel = useEpochStore((s) => s.groqModel);
  const activeExamSession = useEpochStore((s) => s.activeExamSession);
  const notebookCellsByModule = useEpochStore((s) => s.notebookCellsByModule);

  const [messages, setMessages] = useState<SocraticMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  // Strict exam guard: completely unmount while a strict timed exam is running
  const isStrictExamActive =
    Boolean(activeExamSession) &&
    activeExamSession?.strictMode === true &&
    !activeExamSession.submitted;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setOffset({
        x: Math.max(-520, Math.min(20, dragRef.current.origX + dx)),
        y: Math.max(-380, Math.min(20, dragRef.current.origY + dy)),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  if (isStrictExamActive) return null;

  const isLabOrProblem =
    pathname.startsWith("/lab") || pathname.startsWith("/problems");
  const activeSlug = pathname.startsWith("/epoch/")
    ? pathname.split("/epoch/")[1]?.split("/")[0]
    : undefined;
  const activeModule = activeSlug ? resolveModuleSlug(activeSlug) : undefined;

  const activeCode = activeSlug
    ? notebookCellsByModule[activeSlug]?.find((c) => c.kind === "code")?.content
    : notebookCellsByModule["lab-workspace"]?.find((c) => c.kind === "code")?.content;
  const activeTraceback = activeSlug
    ? notebookCellsByModule[activeSlug]?.find((c) => c.stderr)?.stderr
    : notebookCellsByModule["lab-workspace"]?.find((c) => c.stderr)?.stderr;

  const quickPrompts = isLabOrProblem
    ? [
        "Debug my traceback",
        "Explain this shape error",
        "Give a hint without the answer",
      ]
    : [
        "Explain this formula simply",
        "Give a real-world example",
        "Quiz me on this section",
      ];

  const handleSend = async (promptText: string) => {
    const cleaned = promptText.trim();
    if (!cleaned || loading) return;

    const userMsg: SocraticMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: cleaned,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const context: SocraticContextPayload = {
      moduleTitle: activeModule?.title,
      moduleSlug: activeModule?.slug,
      activeCode,
      activeTraceback,
      screenKind: isLabOrProblem ? "lab" : "reader",
    };

    const res = await askSocraticTutor({
      prompt: cleaned,
      history: messages,
      context,
      groqApiKey,
      groqModel,
      locale,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        providerLabel: res.providerLabel,
      },
    ]);
    setLoading(false);
  };

  return (
    <AnimatePresence mode="wait">
      {!isOpen ? (
        <motion.div
          key="tutor-pill"
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 8 }}
          transition={SPRING_CRISP}
          className="no-print fixed bottom-5 right-5 z-40"
        >
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CRISP}
            onClick={() => setOpen(true)}
            className="epoch-card-elevated min-h-[44px] border border-subtle bg-elevated px-5 py-2.5 text-[14px] font-medium text-ink hover:border-ink-muted"
          >
            {dict.tools.assistantButton}
          </motion.button>
        </motion.div>
      ) : (
        <motion.section
          key="tutor-panel"
          aria-label={dict.tools.assistantTitle}
          {...MODAL_SURFACE}
          style={{ x: offset.x, y: offset.y }}
          className="no-print epoch-card-elevated fixed bottom-5 right-5 z-40 flex h-[470px] w-[min(92vw,390px)] flex-col overflow-hidden border border-subtle bg-surface"
        >
      {/* Draggable header bar */}
      <div
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: offset.x,
            origY: offset.y,
          };
        }}
        className="flex cursor-move items-center justify-between border-b border-subtle bg-elevated px-4 py-3 select-none"
      >
        <div>
          <p className="epoch-meta-tag text-forest-ink">
            {groqApiKey ? groqModel : "Local Fallback"}
          </p>
          <h3 className="text-[15px] font-medium text-ink">
            {dict.tools.assistantTitle}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={dict.tools.assistantClose}
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[8px] text-ink-muted hover:text-ink"
        >
          <CloseMark className="h-4 w-4" />
        </button>
      </div>

      {!groqApiKey && (
        <div className="border-b border-subtle bg-canvas px-4 py-2 text-[12px] text-ink-secondary">
          <span>{dict.tools.assistantFallbackNotice} </span>
          <Link href="/settings" className="epoch-link">
            {dict.nav.settings}
          </Link>
        </div>
      )}

      {/* Conversation feed */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="text-[13px] text-ink-muted">
            Ask a conceptual question, trace a matrix shape error, or request a Socratic nudge without revealing the answer.
          </p>
        ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`rounded-[12px] border border-subtle p-3 text-[13px] ${
                  msg.role === "user"
                    ? "ml-6 bg-elevated text-ink"
                    : "mr-4 bg-canvas text-ink-secondary"
                }`}
              >
                {msg.providerLabel && (
                  <p className="mb-1 epoch-meta-tag text-ink-muted">{msg.providerLabel}</p>
                )}
                <MarkdownMath content={msg.content} className="text-[13px]" />
              </motion.div>
            ))
        )}
        {loading && <p className="text-[12px] text-ink-muted">Thinking...</p>}
      </div>

      {/* Single-line context-aware quick prompts */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-subtle bg-surface px-3 py-2">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => handleSend(qp)}
            className="shrink-0 rounded-[8px] border border-subtle bg-canvas px-2.5 py-1 text-[12px] text-ink-secondary hover:border-ink-muted hover:text-ink"
          >
            {qp}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend(input);
        }}
        className="flex items-center gap-2 border-t border-subtle bg-surface px-4 py-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dict.tools.assistantPlaceholder}
          aria-label={dict.tools.assistantPlaceholder}
          className="epoch-input-underline py-2 text-[13px]"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="epoch-btn-primary py-2 px-4 text-[13px] disabled:opacity-40"
        >
          {dict.tools.assistantSend}
        </button>
      </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
