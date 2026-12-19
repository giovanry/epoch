import { INGESTED_VIDEOS } from "@/data/ingested";
import type { CurriculumVideo } from "@/types/content";

const BY_ID: Record<string, CurriculumVideo> = Object.fromEntries(
  INGESTED_VIDEOS.map((v) => [v.youtubeId, v])
);

const DEFAULT_VIDEO: CurriculumVideo = INGESTED_VIDEOS[0] ?? {
  id: "vid-rfscVS0vtbw",
  youtubeId: "rfscVS0vtbw",
  title: "Python Core & Data Structures (Full Course)",
  channel: "freeCodeCamp",
  seriesName: "Python Foundations",
  topicTags: ["python-memory-vectors"],
  embeddable: true,
  verifiedAt: "",
};

const MODULE_VIDEO_IDS: Record<string, string[]> = {
  "python-memory-vectors": ["rfscVS0vtbw", "jYdJDICpQ_0"],
  "py-bigo-complexity": ["D6xkbGLQesk", "rfscVS0vtbw"],
  "cs50p-functions-variables": ["JP7ITIXGpHk", "rfscVS0vtbw"],
  "cs50p-pset-0-einstein": ["JP7ITIXGpHk", "rfscVS0vtbw"],
  "cs50p-conditionals": ["_b6NgY_pMdw", "rfscVS0vtbw"],
  "cs50p-pset-1-deep-thought": ["_b6NgY_pMdw", "rfscVS0vtbw"],
  "cs50p-loops": ["rfscVS0vtbw", "_b6NgY_pMdw"],
  "cs50p-pset-2-camelcase": ["rfscVS0vtbw", "_b6NgY_pMdw"],
  "cs50p-exceptions": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-pset-3-fuel": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-libraries": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-pset-4-bitcoin": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-unit-tests": ["rfscVS0vtbw", "VMj-3S1tku0"],
  "cs50p-pset-5-tests": ["rfscVS0vtbw", "VMj-3S1tku0"],
  "cs50p-file-io": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-pset-6-lines": ["rfscVS0vtbw", "JP7ITIXGpHk"],
  "cs50p-regex": ["rfscVS0vtbw", "PaCmpygFfXo"],
  "cs50p-pset-7-numbers": ["rfscVS0vtbw", "PaCmpygFfXo"],
  "cs50p-oop": ["VMj-3S1tku0", "rfscVS0vtbw"],
  "cs50p-pset-8-cookie-jar": ["VMj-3S1tku0", "rfscVS0vtbw"],
  "cs50p-idiomatic-etc": ["rfscVS0vtbw", "gGxe2mN3kAg"],
  "cs50p-pset-9-generators": ["rfscVS0vtbw", "gGxe2mN3kAg"],
  "numpy-broadcasting": ["D6xkbGLQesk", "jYdJDICpQ_0"],
  "pandas-data-cleaning": ["JP7ITIXGpHk", "8SF_h3xF3cE"],
  "exploratory-statistics": ["_b6NgY_pMdw", "gGxe2mN3kAg"],
  "data-splitting-leakage": ["-7xg8pGcP6w", "UzxYlbK2c7E"],
  "linear-algebra-matrices": ["jYdJDICpQ_0", "aircAruvnKk"],
  "multivariate-calculus-gradients": ["IHZwWFHWa-w", "Ilg3gGewQ5U"],
  "probability-bayes-theorem": ["UzxYlbK2c7E", "-7xg8pGcP6w"],
  "gradient-descent-optimization": ["IHZwWFHWa-w", "5u4G23_OohI"],
  "feature-scaling-pca": ["UzxYlbK2c7E", "jYdJDICpQ_0"],
  "loss-functions-regularization": ["5u4G23_OohI", "IHZwWFHWa-w"],
  "complexity-validation-tuning": ["UzxYlbK2c7E", "-7xg8pGcP6w"],
  "classification-metrics-precision": ["UzxYlbK2c7E", "_rXzeWq4C6w"],
  "roc-auc-f1-evaluation": ["5u4G23_OohI", "_rXzeWq4C6w"],
  "classical-ml-linear-logistic": ["UzxYlbK2c7E", "5u4G23_OohI", "_rXzeWq4C6w"],
  "trees-ensembles-clustering": ["_rXzeWq4C6w", "8SF_h3xF3cE"],
  "kmeans-silhouette-clustering": ["UzxYlbK2c7E", "_rXzeWq4C6w"],
  "perceptron-non-linear-activations": ["aircAruvnKk", "hBBOjCiFcuo"],
  "neural-networks-backprop": ["Ilg3gGewQ5U", "tIeHLnjs5U8", "VMj-3S1tku0"],
  "pytorch-autograd-gpu": ["VMj-3S1tku0", "hBBOjCiFcuo"],
  "pytorch-cuda-training-loops": ["8SF_h3xF3cE", "F4tvM4Vb3A0"],
  "digital-image-conv2d": ["8SF_h3xF3cE", "aircAruvnKk"],
  "convolutional-networks": ["8SF_h3xF3cE", "t3YJ5hKiMQ0"],
  "cnn-resnet-architectures": ["hBBOjCiFcuo", "F4tvM4Vb3A0"],
  "object-detection-yolo-unet": ["F4tvM4Vb3A0", "8SF_h3xF3cE"],
  "text-tfidf-word-embeddings": ["PaCmpygFfXo", "TCH_1BHY58I"],
  "rnn-lstm-sequences": ["P6sfmUTpUmc", "q8SA3rM6ckI"],
  "transformers-self-attention": ["wjZofJX0v4M", "eMlx5fFNoYc", "kCc8FmEb1nY"],
  "olympiad-ai-patterns": ["gGxe2mN3kAg", "kCc8FmEb1nY", "_rXzeWq4C6w"],
};

export function getVideosForModule(slug: string): CurriculumVideo[] {
  const ids = MODULE_VIDEO_IDS[slug];
  if (ids && ids.length > 0) {
    const resolved = ids.map((id) => BY_ID[id]).filter((v): v is CurriculumVideo => Boolean(v));
    if (resolved.length > 0) return resolved;
  }

  const tagged = INGESTED_VIDEOS.filter((v) => v.topicTags.includes(slug));
  if (tagged.length > 0) return tagged.slice(0, 4);

  return [DEFAULT_VIDEO];
}
