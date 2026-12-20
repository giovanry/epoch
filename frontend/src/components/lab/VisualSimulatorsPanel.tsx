"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SPRING_CRISP, TAB_CONTENT_TRANSITION } from "@/lib/motion";
import { GradientDescentSim } from "@/components/lab/GradientDescentSim";
import { ThresholdRocSim } from "@/components/lab/ThresholdRocSim";
import { CnnConvSim } from "@/components/lab/CnnConvSim";
import { OptimizerRaceSim } from "@/components/labs/OptimizerRaceSim";
import { DecisionBoundarySim } from "@/components/labs/DecisionBoundarySim";
import { BiasVarianceSim } from "@/components/labs/BiasVarianceSim";
import { ClusteringAnimatorSim } from "@/components/labs/ClusteringAnimatorSim";
import { PcaProjectionSim } from "@/components/labs/PcaProjectionSim";
import { MiniNeuralNetSim } from "@/components/labs/MiniNeuralNetSim";
import { TransformerAttentionSim } from "@/components/labs/TransformerAttentionSim";
import { QLearningArenaSim } from "@/components/labs/QLearningArenaSim";
import { NumpyArraySandbox } from "@/components/labs/NumpyArraySandbox";
import { DatasetAnatomySim } from "@/components/labs/DatasetAnatomySim";
import { ManualLineFitSim } from "@/components/labs/ManualLineFitSim";
import { CltSamplingLab } from "@/components/labs/CltSamplingLab";
import { ProportionalSamplingLab } from "@/components/labs/ProportionalSamplingLab";
import { DimensionalityPcaLab } from "@/components/labs/DimensionalityPcaLab";
import { TextVectorizationLab } from "@/components/labs/TextVectorizationLab";
import { CostCalibrationLab } from "@/components/labs/CostCalibrationLab";
import { NaiveBayesSmoothingLab } from "@/components/labs/NaiveBayesSmoothingLab";

const SIMULATOR_OPTIONS = [
  { id: "dataset-anatomy", label: "Dataset Anatomy", render: () => <DatasetAnatomySim /> },
  { id: "numpy-sandbox", label: "NumPy Array Sandbox", render: () => <NumpyArraySandbox /> },
  { id: "clt-sampling", label: "CLT & Sampling", render: () => <CltSamplingLab /> },
  { id: "proportional-sampling", label: "Stratified Split", render: () => <ProportionalSamplingLab /> },
  { id: "dimensionality-pca", label: "Curse & PCA (InferML)", render: () => <DimensionalityPcaLab /> },
  { id: "text-vectorization", label: "BoW / TF-IDF / BM25", render: () => <TextVectorizationLab /> },
  { id: "cost-calibration", label: "Cost Matrix & Tau", render: () => <CostCalibrationLab /> },
  { id: "naive-bayes-smoothing", label: "Naive Bayes Smoothing", render: () => <NaiveBayesSmoothingLab /> },
  { id: "manual-line-fit", label: "Manual Line Fit", render: () => <ManualLineFitSim /> },
  { id: "gradient-descent", label: "Gradient Descent", render: () => <GradientDescentSim /> },
  { id: "optimizer-race", label: "Optimizer Race", render: () => <OptimizerRaceSim /> },
  { id: "decision-boundary", label: "Decision Boundary", render: () => <DecisionBoundarySim /> },
  { id: "bias-variance", label: "Bias vs Variance", render: () => <BiasVarianceSim /> },
  { id: "threshold-roc", label: "Threshold & ROC", render: () => <ThresholdRocSim /> },
  { id: "clustering", label: "K-Means & Clustering", render: () => <ClusteringAnimatorSim /> },
  { id: "pca", label: "PCA Projection", render: () => <PcaProjectionSim /> },
  { id: "cnn-conv", label: "2D Convolution Filter", render: () => <CnnConvSim /> },
  { id: "mini-nn", label: "Mini Neural Network", render: () => <MiniNeuralNetSim /> },
  { id: "transformer-attention", label: "Transformer Attention", render: () => <TransformerAttentionSim /> },
  { id: "q-learning", label: "Gridworld Q-Learning", render: () => <QLearningArenaSim /> },
] as const;

interface VisualSimulatorsPanelProps {
  initialSimId?: string | null;
}

export const VisualSimulatorsPanel: React.FC<VisualSimulatorsPanelProps> = ({
  initialSimId,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    SIMULATOR_OPTIONS.find((s) => s.id === initialSimId)?.id ?? "gradient-descent"
  );

  const activeSim =
    SIMULATOR_OPTIONS.find((s) => s.id === selectedId) ?? SIMULATOR_OPTIONS[0];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {SIMULATOR_OPTIONS.map((sim) => {
          const isCurrent = sim.id === activeSim.id;
          return (
            <motion.button
              key={sim.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_CRISP}
              onClick={() => setSelectedId(sim.id)}
              className={`relative min-h-[38px] rounded-[12px] px-3 py-1.5 text-[13px] transition-colors ${
                isCurrent
                  ? "text-white font-medium"
                  : "border border-subtle bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {isCurrent && (
                <motion.span
                  layoutId="sim-selector-pill"
                  transition={SPRING_CRISP}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[12px] bg-accent"
                />
              )}
              <span className="relative z-10">{sim.label}</span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSim.id}
          {...TAB_CONTENT_TRANSITION}
          className="epoch-card overflow-x-auto"
        >
          {activeSim.render()}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};
