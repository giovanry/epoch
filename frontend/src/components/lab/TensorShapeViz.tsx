"use client";

import React from "react";
import { useTranslation } from "@/lib/i18n";
import type { KernelVariableInfo } from "@/lib/kernelClient";

interface TensorShapeVizProps {
  variables: KernelVariableInfo[];
  stderr?: string;
}

function detectShapeMismatch(stderr?: string): string | null {
  if (!stderr) return null;
  const matmulMatch = stderr.match(
    /shapes?\s*\(([^)]+)\)\s*and\s*\(([^)]+)\)\s*not aligned/i
  );
  if (matmulMatch) {
    return `Matrix inner dimension mismatch: (${matmulMatch[1]}) cannot multiply (${matmulMatch[2]}). Transpose or align the trailing/leading axes.`;
  }
  const broadcastMatch = stderr.match(
    /operands could not be broadcast together with shapes\s*\(([^)]+)\)\s*\(([^)]+)\)/i
  );
  if (broadcastMatch) {
    return `Broadcasting mismatch between (${broadcastMatch[1]}) and (${broadcastMatch[2]}). Align trailing axes or use keepdims=True.`;
  }
  if (stderr.includes("ValueError") && stderr.toLowerCase().includes("shape")) {
    return stderr.split("\n").pop() || "Shape mismatch detected.";
  }
  return null;
}

export const TensorShapeViz: React.FC<TensorShapeVizProps> = ({
  variables,
  stderr,
}) => {
  const { dict } = useTranslation();
  const shapedVars = variables.filter((v) => Array.isArray(v.shape) && v.shape.length > 0);
  const mismatch = detectShapeMismatch(stderr);

  return (
    <section className="epoch-card space-y-4">
      <div className="flex items-center justify-between border-b border-subtle pb-3">
        <h3 className="text-[18px] font-semibold text-ink">{dict.lab.tensorViz}</h3>
        <span className="font-mono text-[12px] text-ink-muted">
          {shapedVars.length} tensors
        </span>
      </div>

      {mismatch && (
        <div
          role="alert"
          className="rounded-[12px] border border-accent-border bg-canvas p-3 text-[13px] text-accent-ink"
        >
          {mismatch}
        </div>
      )}

      {shapedVars.length === 0 ? (
        <p className="text-[13px] text-ink-muted">{dict.lab.tensorEmpty}</p>
      ) : (
        <div className="flex flex-wrap items-center gap-3 overflow-x-auto pb-1">
          {shapedVars.map((v, idx) => (
            <React.Fragment key={v.name}>
              <div
                className={`min-w-[110px] rounded-[12px] border px-3.5 py-2.5 ${
                  mismatch ? "border-accent-border bg-canvas" : "border-subtle bg-canvas"
                }`}
              >
                <p className="font-serif text-[15px] text-ink">{v.name}</p>
                <p className="mt-0.5 font-mono text-[12px] text-accent-ink">
                  ({v.shape?.join(", ")})
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                  {v.dtype || v.type}
                </p>
              </div>
              {idx < shapedVars.length - 1 && (
                <span aria-hidden="true" className="font-mono text-ink-muted">
                  -&gt;
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </section>
  );
};
