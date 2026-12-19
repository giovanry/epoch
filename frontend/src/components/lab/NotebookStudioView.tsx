"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { KernelVariableInfo } from "@/lib/kernelClient";
import { useTranslation } from "@/lib/i18n";
import { PythonNotebook } from "@/components/lab/PythonNotebook";
import { TensorShapeViz } from "@/components/lab/TensorShapeViz";
import { HyperparamSandbox } from "@/components/lab/HyperparamSandbox";
import { RunComparator } from "@/components/lab/RunComparator";
import { SPRING_CRISP } from "@/lib/motion";

const NOTEBOOK_TEMPLATES = [
  {
    id: "numpy-blank",
    label: "Blank NumPy Workspace",
    code: `import numpy as np\n\nX = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])\nW = np.array([[0.5], [-0.5]])\nY = X @ W\nprint("Y shape:", Y.shape)\nprint("Y values:\\n", Y)`,
  },
  {
    id: "zscore-norm",
    label: "Feature Z-Score & Covariance",
    code: `import numpy as np\n\nX = np.array([[45.0, 2.0], [72.0, 3.0], [110.0, 4.0], [36.0, 1.0]])\nmu = X.mean(axis=0, keepdims=True)\nsigma = X.std(axis=0, keepdims=True)\nX_std = (X - mu) / sigma\ncov = (X_std.T @ X_std) / len(X)\nprint("Standardized shape:", X_std.shape)\nprint("Covariance matrix:\\n", np.round(cov, 3))`,
  },
  {
    id: "gd-loop",
    label: "Gradient Descent Loop",
    code: `import numpy as np\n\nw = -2.5\nlr = 0.2\nfor step in range(8):\n    grad = 2 * (w - 2.0)\n    w = w - lr * grad\n    loss = (w - 2.0) ** 2 + 1.0\n    print(f"Step {step+1}: w={w:.4f}, loss={loss:.4f}")`,
  },
  {
    id: "sklearn-baseline",
    label: "Scikit-Learn Iris Baseline",
    code: `from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LogisticRegression\n\nX, y = load_iris(return_X_y=True)\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)\nclf = LogisticRegression(max_iter=300).fit(X_tr, y_tr)\nprint("Test Accuracy:", round(float(clf.score(X_te, y_te)), 4))`,
  },
] as const;

interface NotebookStudioViewProps {
  notebookId?: string;
  initialDatasetId?: string | null;
}

export const NotebookStudioView: React.FC<NotebookStudioViewProps> = ({
  notebookId = "notebook-studio",
  initialDatasetId,
}) => {
  const { locale } = useTranslation();
  const isId = locale === "id";

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(NOTEBOOK_TEMPLATES[0].id);
  const [variables, setVariables] = useState<KernelVariableInfo[]>([]);
  const [stderr, setStderr] = useState("");

  const activeTemplate =
    NOTEBOOK_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? NOTEBOOK_TEMPLATES[0];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 space-y-6">
      <header className="flex flex-col gap-4 border-b border-subtle pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="epoch-meta-tag text-forest-ink">Local Python Kernel</p>
          <h1 className="mt-1 text-[34px] font-normal">Notebook Studio</h1>
          <p className="mt-1 text-[15px] text-ink-secondary">
            {isId
              ? "Tulis sel kode Python, lacak bentuk tensor NumPy secara langsung, dan log eksperimen model."
              : "Execute multi-cell Python code locally, inspect NumPy tensor shapes, and log model runs."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {NOTEBOOK_TEMPLATES.map((tpl) => {
            const current = tpl.id === selectedTemplateId;
            return (
              <motion.button
                key={tpl.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CRISP}
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`relative min-h-[38px] rounded-[10px] px-3 py-1.5 text-[12px] transition-colors ${
                  current
                    ? "text-white font-semibold"
                    : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {current && (
                  <motion.span
                    layoutId="notebook-tpl-pill"
                    transition={SPRING_CRISP}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[10px] bg-accent"
                  />
                )}
                <span className="relative z-10">{tpl.label}</span>
              </motion.button>
            );
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <PythonNotebook
            key={`${notebookId}-${activeTemplate.id}`}
            moduleSlug={`${notebookId}-${activeTemplate.id}`}
            datasetId={initialDatasetId || "linear_housing"}
            initialCode={activeTemplate.code}
            onExecutionUpdate={(info) => {
              setVariables(info.variables);
              setStderr(info.stderr);
            }}
          />
          <TensorShapeViz variables={variables} stderr={stderr} />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <HyperparamSandbox />
          <RunComparator />
        </div>
      </div>
    </div>
  );
};
