"use client";

import React, { useEffect, useRef, useState } from "react";
import { getCompanionTerminalWsUrl, getSavedCompanionToken } from "@/lib/companionClient";

interface TerminalLine {
  id: string;
  kind: "cmd" | "stdout" | "stderr" | "info";
  text: string;
}

interface DraftTerminalPanelProps {
  open: boolean;
  onToggle: () => void;
  companionOnline: boolean;
  runtimeLabel: string;
  cellCount: number;
  queuedCommand: string | null;
  onConsumeQueuedCommand: () => void;
  onOpenShortcuts: () => void;
}

export const DraftTerminalPanel: React.FC<DraftTerminalPanelProps> = ({
  open,
  onToggle,
  companionOnline,
  runtimeLabel,
  cellCount,
  queuedCommand,
  onConsumeQueuedCommand,
  onOpenShortcuts,
}) => {
  const [command, setCommand] = useState("");
  const [cwd, setCwd] = useState("~/EpochWorkspace");
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: "init-1",
      kind: "info",
      text: "Draft Terminal siap. Ketik perintah shell (misal `ls input`, `pip install ...`, atau `kaggle datasets download ...`).",
    },
  ]);
  const wsRef = useRef<WebSocket | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines, open]);

  useEffect(() => {
    if (queuedCommand) {
      setCommand(queuedCommand);
      onConsumeQueuedCommand();
    }
  }, [queuedCommand, onConsumeQueuedCommand]);

  useEffect(() => {
    if (!open || !companionOnline) return;
    const token = getSavedCompanionToken();
    if (!token) return;

    const ws = new WebSocket(getCompanionTerminalWsUrl(token));
    wsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.type === "ready" && msg.cwd) {
          setCwd(String(msg.cwd));
        } else if (msg.type === "output") {
          if (msg.cwd) setCwd(String(msg.cwd));
          const additions: TerminalLine[] = [];
          if (msg.stdout) {
            additions.push({ id: `out-${Date.now()}-1`, kind: "stdout", text: String(msg.stdout) });
          }
          if (msg.stderr) {
            additions.push({ id: `err-${Date.now()}-2`, kind: "stderr", text: String(msg.stderr) });
          }
          if (additions.length === 0) {
            additions.push({
              id: `ok-${Date.now()}`,
              kind: "info",
              text: `(selesai, kode keluar ${msg.exitCode ?? 0})`,
            });
          }
          setLines((prev) => [...prev.slice(-80), ...additions]);
        }
      } catch {
        // ignore malformed terminal packet
      }
    };

    return () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    };
  }, [open, companionOnline]);

  const handleRunCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = command.trim();
    if (!cmd) return;
    setLines((prev) => [...prev.slice(-80), { id: `cmd-${Date.now()}`, kind: "cmd", text: `$ ${cmd}` }]);
    setCommand("");

    if (!companionOnline || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setLines((prev) => [
        ...prev,
        {
          id: `offline-${Date.now()}`,
          kind: "stderr",
          text: "Epoch Companion lokal belum terhubung ke WebSocket /ws/terminal. Jalankan `epoch-companion start` di komputer Anda untuk eksekusi shell.",
        },
      ]);
      return;
    }
    wsRef.current.send(JSON.stringify({ command: cmd }));
  };

  return (
    <div
      className="flex flex-col border-t"
      style={{
        backgroundColor: "var(--nb-panel)",
        borderColor: "var(--nb-border)",
        color: "var(--nb-ink)",
      }}
    >
      {open && (
        <div
          className="flex h-[220px] flex-col border-b"
          style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-cell)" }}
        >
          <div
            className="flex items-center justify-between gap-3 border-b px-4 py-1.5 font-mono text-[11px]"
            style={{ borderColor: "var(--nb-border)", backgroundColor: "var(--nb-panel)" }}
          >
            <span className="truncate" style={{ color: "var(--nb-muted)" }}>
              Draft Terminal ({cwd})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCommand("ls input")}
                className="rounded border px-2 py-0.5 text-[10px]"
                style={{ borderColor: "var(--nb-border)" }}
              >
                ls input
              </button>
              <button
                type="button"
                onClick={() => setCommand("python --version")}
                className="rounded border px-2 py-0.5 text-[10px]"
                style={{ borderColor: "var(--nb-border)" }}
              >
                python --version
              </button>
              <button
                type="button"
                onClick={() => setLines([])}
                className="text-[10px]"
                style={{ color: "var(--nb-muted)" }}
              >
                Bersihkan
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-2 font-mono text-[12px] space-y-1">
            {lines.map((ln) => (
              <pre
                key={ln.id}
                className="m-0 whitespace-pre-wrap break-all font-mono text-[12px]"
                style={{
                  color:
                    ln.kind === "cmd"
                      ? "var(--nb-accent)"
                      : ln.kind === "stderr"
                      ? "#DC2626"
                      : ln.kind === "info"
                      ? "var(--nb-muted)"
                      : "var(--nb-ink)",
                }}
              >
                {ln.text}
              </pre>
            ))}
            <div ref={logEndRef} />
          </div>

          <form
            onSubmit={handleRunCommand}
            className="flex items-center gap-2 border-t px-4 py-1.5"
            style={{ borderColor: "var(--nb-border)" }}
          >
            <span className="font-mono text-[12px] font-bold" style={{ color: "var(--nb-accent)" }}>
              $
            </span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Ketik perintah terminal lalu tekan Enter..."
              className="flex-1 bg-transparent font-mono text-[12px] outline-none"
            />
            <button
              type="submit"
              className="rounded px-2.5 py-1 font-mono text-[11px] font-semibold text-white"
              style={{ backgroundColor: "var(--nb-accent)" }}
            >
              Jalankan
            </button>
          </form>
        </div>
      )}

      {/* Thin Bottom Status Bar */}
      <div className="flex h-9 items-center justify-between gap-3 px-4 font-mono text-[11px]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-1.5 rounded px-2 py-1 font-medium transition-colors"
            style={{
              backgroundColor: open ? "var(--nb-cell)" : "transparent",
              color: open ? "var(--nb-accent)" : "var(--nb-ink)",
            }}
          >
            <span>&gt;_</span>
            <span>Console / Draft Terminal</span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="hidden sm:inline-flex items-center gap-1 rounded px-2 py-1 hover:underline"
            style={{ color: "var(--nb-muted)" }}
          >
            <span>? Pintasan Keyboard</span>
          </button>
        </div>

        <div className="flex items-center gap-3" style={{ color: "var(--nb-muted)" }}>
          <span>{cellCount} sel</span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: companionOnline ? "#16A34A" : "var(--nb-forest)" }}
            />
            <span>{runtimeLabel}</span>
          </span>
        </div>
      </div>
    </div>
  );
};
