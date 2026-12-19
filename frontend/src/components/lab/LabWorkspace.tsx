"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { resolveModuleSlug } from "@/data/curriculum";
import type { KernelVariableInfo } from "@/lib/kernelClient";
import { PythonNotebook } from "@/components/lab/PythonNotebook";
import { HyperparamSandbox } from "@/components/lab/HyperparamSandbox";
import { DatasetInspector } from "@/components/lab/DatasetInspector";
import { TensorShapeViz } from "@/components/lab/TensorShapeViz";
import { RunComparator } from "@/components/lab/RunComparator";
import { VisualSimulatorsPanel } from "@/components/lab/VisualSimulatorsPanel";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";

export const LabWorkspace: React.FC<{ defaultTab?: "notebook" | "simulators" }> = ({
  defaultTab = "notebook",
}) => {
  const searchParams = useSearchParams();
  const { dict } = useTranslation();

  const moduleParam = searchParams.get("module");
  const simParam = searchParams.get("sim");
  const matchedModule = moduleParam ? resolveModuleSlug(moduleParam) : undefined;

  const [tab, setTab] = useState<"notebook" | "simulators">(
    simParam ? "simulators" : defaultTab
  );
  const [variables, setVariables] = useState<KernelVariableInfo[]>([]);
  const [stderr, setStderr] = useState("");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="epoch-meta-tag text-forest-ink">Local Python Execution</p>
          <h1 className="text-[36px] font-normal sm:text-[40px]">{dict.lab.heading}</h1>
          <p className="text-[16px] text-ink-secondary">{dict.lab.lead}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["notebook", "simulators"] as const).map((tabId) => {
            const active = tab === tabId;
            const label =
              tabId === "notebook" ? dict.lab.notebookTab : dict.lab.simulatorsTab;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setTab(tabId)}
                className={`relative min-h-[44px] rounded-[12px] px-4 py-2 text-[14px] transition-colors ${
                  active
                    ? "text-white font-semibold"
                    : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lab-main-tab-pill"
                    transition={SPRING_CRISP}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div key={tab} {...TAB_CONTENT_TRANSITION}>
          {tab === "notebook" ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <PythonNotebook
                  moduleSlug={matchedModule?.slug ?? "lab-workspace"}
                  datasetId={matchedModule?.datasetId ?? "linear_housing"}
                  initialCode={
                    matchedModule?.starterNotebookCode ??
                    `import numpy as np\n\nX = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])\nW = np.array([[0.5], [-0.5]])\nY = X @ W\nprint("Y shape:", Y.shape)`
                  }
                  onExecutionUpdate={(info) => {
                    setVariables(info.variables);
                    setStderr(info.stderr);
                  }}
                />
                <TensorShapeViz variables={variables} stderr={stderr} />
                <RunComparator />
              </div>

              <div className="space-y-6 lg:col-span-5">
                <HyperparamSandbox />
                <DatasetInspector
                  defaultDatasetId={matchedModule?.datasetId ?? "linear_housing"}
                />
              </div>
            </div>
          ) : (
            <VisualSimulatorsPanel
              initialSimId={simParam ?? matchedModule?.linkedSimulatorId}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
