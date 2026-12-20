import { EPOCH_MODULES, resolveModuleSlug } from "@/data/curriculum";

export const ROADMAP_ALIAS_TO_EPOCH_SLUG: Record<string, string> = {
  "python-ml": "python-memory-vectors",
  "data-pandas": "pandas-data-cleaning",
  "data-fe": "feature-scaling-pca",
  "eda-stats": "exploratory-statistics",
  "math-linalg": "linear-algebra-matrices",
  "math-calc": "multivariate-calculus-gradients",
  "math-prob": "probability-bayes-theorem",
  "classical-ml": "classical-ml-linear-logistic",
  "supervised-reg": "loss-functions-regularization",
  "house-prices-case": "trees-ensembles-clustering",
  "eval-metrics": "classification-metrics-precision",
  "gbdt-boosting": "roc-auc-f1-evaluation",
  "dl-core": "neural-networks-backprop",
  "cv-resnet": "cnn-resnet-architectures",
  "makemore-mlp": "text-tfidf-word-embeddings",
  "build-gpt": "transformers-self-attention",
  "nlp-transformers": "transformers-self-attention",
  "mlops-deploy": "olympiad-ai-patterns",
  "tools-linux-git-ssh": "tools-linux-git-ssh",
  "audio-speech": "audio-speech",
  "q-learning": "olympiad-ai-patterns",
};

export function resolveRoadmapTargetSlug(rawNodeOrSlug?: string | null): string {
  if (!rawNodeOrSlug) return EPOCH_MODULES[0].slug;
  const aliasMatch = ROADMAP_ALIAS_TO_EPOCH_SLUG[rawNodeOrSlug];
  if (aliasMatch) return aliasMatch;
  const modMatch = resolveModuleSlug(rawNodeOrSlug);
  return modMatch ? modMatch.slug : EPOCH_MODULES[0].slug;
}

export function getNodeKeysForEpochSlug(epochSlug: string): string[] {
  const keys = [epochSlug];
  for (const [alias, target] of Object.entries(ROADMAP_ALIAS_TO_EPOCH_SLUG)) {
    if (target === epochSlug) keys.push(alias);
  }
  return keys;
}
