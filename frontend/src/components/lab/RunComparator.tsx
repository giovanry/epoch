"use client";

import React, { useMemo, useState } from "react";
import { useEpochStore } from "@/store/useEpochStore";
import { useTranslation } from "@/lib/i18n";

export const RunComparator: React.FC = () => {
  const { dict } = useTranslation();
  const runs = useEpochStore((s) => s.experimentRuns);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const bestValues = useMemo(() => {
    const losses = runs.map((r) => r.metrics.loss).filter((v): v is number => typeof v === "number");
    const accs = runs.map((r) => r.metrics.accuracy).filter((v): v is number => typeof v === "number");
    const f1s = runs.map((r) => r.metrics.f1Score).filter((v): v is number => typeof v === "number");
    const rmses = runs.map((r) => r.metrics.rmse).filter((v): v is number => typeof v === "number");
    return {
      minLoss: losses.length ? Math.min(...losses) : undefined,
      maxAcc: accs.length ? Math.max(...accs) : undefined,
      maxF1: f1s.length ? Math.max(...f1s) : undefined,
      minRmse: rmses.length ? Math.min(...rmses) : undefined,
    };
  }, [runs]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedRuns = selectedIds
    .map((id) => runs.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <section className="epoch-card space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-subtle pb-3">
        <h3 className="text-[18px] font-semibold text-ink">{dict.lab.runComparator}</h3>
        <span className="font-mono text-[12px] text-ink-muted">{runs.length} runs</span>
      </div>

      {runs.length === 0 ? (
        <p className="text-[14px] text-ink-muted">{dict.lab.runsEmpty}</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-subtle text-[12px] text-ink-muted">
                  <th className="py-2 pr-3 font-medium">Diff</th>
                  <th className="py-2 pr-3 font-medium">Module / Parameters</th>
                  <th className="py-2 pr-3 font-medium">Loss</th>
                  <th className="py-2 pr-3 font-medium">Accuracy</th>
                  <th className="py-2 pr-3 font-medium">F1-Score</th>
                  <th className="py-2 font-medium">RMSE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {runs.map((run) => {
                  const isBestLoss =
                    run.metrics.loss !== undefined && run.metrics.loss === bestValues.minLoss;
                  const isBestAcc =
                    run.metrics.accuracy !== undefined &&
                    run.metrics.accuracy === bestValues.maxAcc;
                  const isBestF1 =
                    run.metrics.f1Score !== undefined && run.metrics.f1Score === bestValues.maxF1;
                  const isBestRmse =
                    run.metrics.rmse !== undefined && run.metrics.rmse === bestValues.minRmse;

                  return (
                    <tr key={run.id}>
                      <td className="py-3 pr-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(run.id)}
                          onChange={() => toggleSelect(run.id)}
                          aria-label={`Compare run ${run.id}`}
                          className="h-4 w-4 accent-[#C0512F]"
                        />
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-mono text-[12px] text-ink">{run.moduleSlug}</p>
                        <p className="text-[11px] text-ink-muted">
                          {Object.entries(run.hyperparams)
                            .map(([k, v]) => `${k}=${v}`)
                            .join(", ")}
                        </p>
                      </td>
                      <td className="py-3 pr-3 font-serif-num text-[16px] text-ink">
                        {run.metrics.loss !== undefined ? run.metrics.loss.toFixed(4) : "-"}
                        {isBestLoss && (
                          <span className="ml-1.5 rounded-[8px] bg-forest px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-[#FAF7F2]">
                            {dict.lab.bestTag}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-serif-num text-[16px] text-ink">
                        {run.metrics.accuracy !== undefined
                          ? run.metrics.accuracy.toFixed(4)
                          : "-"}
                        {isBestAcc && (
                          <span className="ml-1.5 rounded-[8px] bg-forest px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-[#FAF7F2]">
                            {dict.lab.bestTag}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-serif-num text-[16px] text-ink">
                        {run.metrics.f1Score !== undefined ? run.metrics.f1Score.toFixed(4) : "-"}
                        {isBestF1 && (
                          <span className="ml-1.5 rounded-[8px] bg-forest px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-[#FAF7F2]">
                            {dict.lab.bestTag}
                          </span>
                        )}
                      </td>
                      <td className="py-3 font-serif-num text-[16px] text-ink">
                        {run.metrics.rmse !== undefined ? run.metrics.rmse.toFixed(4) : "-"}
                        {isBestRmse && (
                          <span className="ml-1.5 rounded-[8px] bg-forest px-1.5 py-0.5 font-sans text-[10px] uppercase tracking-[0.06em] text-[#FAF7F2]">
                            {dict.lab.bestTag}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {comparedRuns.length === 2 && (
            <div className="rounded-[12px] border border-subtle bg-canvas p-4">
              <p className="mb-3 epoch-meta-tag text-forest-ink">{dict.lab.compareSelected}</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {comparedRuns.map((r) => (
                  <div key={r.id} className="space-y-1 text-[13px]">
                    <p className="font-mono text-ink">{r.moduleSlug}</p>
                    <p className="font-mono text-[12px] text-ink-muted">
                      {JSON.stringify(r.hyperparams)}
                    </p>
                    <p className="font-serif-num text-[15px] text-ink-secondary">
                      Loss: {r.metrics.loss?.toFixed(4) ?? "-"} | Acc:{" "}
                      {r.metrics.accuracy?.toFixed(4) ?? "-"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
