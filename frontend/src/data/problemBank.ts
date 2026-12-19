import type { TrackId } from "@/store/useEpochStore";

export type ProblemKind = "mcq" | "math-derivation" | "coding";
export type DifficultyLevel = "foundational" | "intermediate" | "olympiad";

export interface SvgDiagramSpec {
  id: string;
  caption: string;
  svgMarkup: string;
}

export interface HintLadderSpec {
  tier1Concept: string;
  tier2Pseudocode: string;
  tier3CodeDiff: string;
}

export interface EpochProblem {
  id: string;
  moduleSlug: string;
  track: TrackId;
  title: string;
  kind: ProblemKind;
  difficulty: DifficultyLevel;
  promptMarkdown: string;
  diagram?: SvgDiagramSpec;
  options?: { id: string; labelMarkdown: string }[];
  correctOptionId?: string;
  expectedNumericValue?: number;
  tolerance?: number;
  expectedLatexHint?: string;
  starterCode?: string;
  testCases?: {
    id: string;
    description: string;
    assertionCode: string;
    hidden?: boolean;
  }[];
  hints: HintLadderSpec;
  explanationMarkdown: string;
}

export const PROBLEM_BANK: EpochProblem[] = [
  // Track 01: Explore Python (8 problems)
  {
    id: "py-01-broadcast",
    moduleSlug: "numpy-broadcasting",
    track: "explore-python",
    title: "NumPy Broadcasting Compatibility",
    kind: "mcq",
    difficulty: "foundational",
    promptMarkdown:
      "You have array `A` with shape `(4, 1, 5)` and array `B` with shape `(3, 5)`. What is the resulting shape of `A + B` under NumPy broadcasting rules?",
    options: [
      { id: "a", labelMarkdown: "`(4, 3, 5)`" },
      { id: "b", labelMarkdown: "`(4, 1, 5)`" },
      { id: "c", labelMarkdown: "`(3, 5)`" },
      { id: "d", labelMarkdown: "Raises `ValueError: operands could not be broadcast together`" },
    ],
    correctOptionId: "a",
    hints: {
      tier1Concept:
        "Align shapes from right to left (trailing dimensions first), treating missing leading dimensions on the smaller array as size 1.",
      tier2Pseudocode:
        "A: (4, 1, 5)\nB: (1, 3, 5)\nCompare axis by axis from right to left: max(4,1)=4, max(1,3)=3, max(5,5)=5.",
      tier3CodeDiff:
        "+ import numpy as np\n+ A = np.zeros((4, 1, 5))\n+ B = np.zeros((3, 5))\n+ print((A + B).shape)  # (4, 3, 5)",
    },
    explanationMarkdown:
      "Comparing from trailing axes: axis -1 has `(5, 5)`, axis -2 has `(1, 3)` which stretches to `3`, and axis -3 compares `(4, missing=1)` giving `4`. Result shape is `(4, 3, 5)`.",
  },
  {
    id: "py-02-euclidean",
    moduleSlug: "numpy-broadcasting",
    track: "explore-python",
    title: "Vectorized Pairwise Euclidean Distance",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `pairwise_distances(A, B)` given `A` of shape `(N, D)` and `B` of shape `(M, D)`. Return an `(N, M)` matrix where entry `(i, j)` is the Euclidean distance $\\|A_i - B_j\\|_2$ without Python loops.",
    starterCode: `import numpy as np

def pairwise_distances(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    # Return shape (N, M) Euclidean distances
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Basic 2D coordinate distances",
        assertionCode:
          "A = np.array([[0.0, 0.0], [3.0, 4.0]])\nB = np.array([[0.0, 0.0], [0.0, 4.0]])\nD = pairwise_distances(A, B)\nassert D.shape == (2, 2)\nassert np.allclose(D, [[0.0, 4.0], [5.0, 3.0]], atol=1e-4)",
      },
      {
        id: "tc-2",
        description: "Rectangular (3, 4) vs (2, 4) batch",
        assertionCode:
          "rng = np.random.default_rng(0)\nA = rng.normal(size=(3, 4))\nB = rng.normal(size=(2, 4))\nD = pairwise_distances(A, B)\nexpected = np.sqrt(((A[:, None, :] - B[None, :, :]) ** 2).sum(axis=-1))\nassert np.allclose(D, expected, atol=1e-5)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept:
        "Expand `A` to `(N, 1, D)` and `B` to `(1, M, D)` so subtraction broadcasts into `(N, M, D)`.",
      tier2Pseudocode:
        "diff = A[:, None, :] - B[None, :, :]\nreturn sqrt(sum(diff ** 2, axis=-1))",
      tier3CodeDiff:
        "  def pairwise_distances(A: np.ndarray, B: np.ndarray) -> np.ndarray:\n-     pass\n+     diff = A[:, None, :] - B[None, :, :]\n+     return np.sqrt(np.sum(diff ** 2, axis=-1))",
    },
    explanationMarkdown:
      "Adding singleton dimensions via `[:, None, :]` and `[None, :, :]` computes all `N x M` difference vectors in one broadcasted tensor operation.",
  },
  {
    id: "py-03-groupby-impute",
    moduleSlug: "pandas-data-cleaning",
    track: "explore-python",
    title: "Pandas Group-By Mean Imputation",
    kind: "coding",
    difficulty: "foundational",
    promptMarkdown:
      "Write `impute_group_mean(df, group_col, value_col)` that returns a new copy of `df` where missing (`NaN`) values in `value_col` are filled with the mean of their own `group_col`.",
    starterCode: `import pandas as pd

def impute_group_mean(df: pd.DataFrame, group_col: str, value_col: str) -> pd.DataFrame:
    # Return copy of df with NaNs in value_col filled by group mean
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Two groups with distinct means",
        assertionCode:
          "df = pd.DataFrame({'g': ['A', 'A', 'B', 'B', 'B'], 'v': [10.0, None, 30.0, 50.0, None]})\nout = impute_group_mean(df, 'g', 'v')\nassert out['v'].tolist() == [10.0, 10.0, 30.0, 50.0, 40.0]\nassert df['v'].isna().sum() == 2",
      },
      {
        id: "tc-2",
        description: "Preserves non-missing entries unchanged",
        assertionCode:
          "df = pd.DataFrame({'g': ['X', 'X'], 'v': [4.5, 5.5]})\nout = impute_group_mean(df, 'g', 'v')\nassert out['v'].tolist() == [4.5, 5.5]",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept:
        "`df.groupby(group_col)[value_col].transform('mean')` produces a Series aligned with `df.index`.",
      tier2Pseudocode:
        "copy = df.copy()\ngroup_means = copy.groupby(group_col)[value_col].transform('mean')\ncopy[value_col] = copy[value_col].fillna(group_means)",
      tier3CodeDiff:
        "  def impute_group_mean(df: pd.DataFrame, group_col: str, value_col: str) -> pd.DataFrame:\n-     pass\n+     out = df.copy()\n+     means = out.groupby(group_col)[value_col].transform('mean')\n+     out[value_col] = out[value_col].fillna(means)\n+     return out",
    },
    explanationMarkdown:
      "Using `.transform('mean')` avoids manual merges by broadcasting each group's scalar mean back onto every row index.",
  },
  {
    id: "py-04-zscore-outliers",
    moduleSlug: "exploratory-statistics",
    track: "explore-python",
    title: "Outlier Filtering with Z-Scores",
    kind: "coding",
    difficulty: "foundational",
    promptMarkdown:
      "Implement `filter_zscore_outliers(values, threshold=2.0)` for a 1D NumPy array `values`. Return the filtered 1D array keeping only elements with $|(x - \\mu)/\\sigma| \\le \\text{threshold}$. If $\\sigma = 0$, return `values.copy()`.",
    starterCode: `import numpy as np

def filter_zscore_outliers(values: np.ndarray, threshold: float = 2.0) -> np.ndarray:
    # Filter elements exceeding |z| > threshold
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Removes extreme spike",
        assertionCode:
          "arr = np.array([10.0, 11.0, 10.0, 9.0, 10.0, 100.0])\nout = filter_zscore_outliers(arr, 1.8)\nassert 100.0 not in out and len(out) == 5",
      },
      {
        id: "tc-2",
        description: "Zero variance guard",
        assertionCode:
          "arr = np.array([5.0, 5.0, 5.0])\nout = filter_zscore_outliers(arr, 2.0)\nassert np.allclose(out, arr)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept:
        "Compute `mu = values.mean()` and `sigma = values.std()`, guard `sigma == 0`, then apply boolean masking.",
      tier2Pseudocode:
        "if sigma == 0: return values.copy()\nz = abs((values - mu) / sigma)\nreturn values[z <= threshold]",
      tier3CodeDiff:
        "  def filter_zscore_outliers(values: np.ndarray, threshold: float = 2.0) -> np.ndarray:\n-     pass\n+     mu = float(np.mean(values))\n+     sigma = float(np.std(values))\n+     if sigma == 0.0:\n+         return values.copy()\n+     z = np.abs((values - mu) / sigma)\n+     return values[z <= threshold]",
    },
    explanationMarkdown:
      "Boolean array indexing filters out values beyond `threshold` standard deviations while avoiding division by zero on constant vectors.",
  },
  {
    id: "py-05-stratified-split",
    moduleSlug: "data-splitting-leakage",
    track: "explore-python",
    title: "Stratified Train-Test Splitting",
    kind: "mcq",
    difficulty: "foundational",
    promptMarkdown:
      "A binary fraud dataset has 980 negative samples and 20 positive samples. Why is `train_test_split(X, y, test_size=0.2, stratify=y)` preferred over an unstratified split?",
    options: [
      { id: "a", labelMarkdown: "It preserves the 98:2 class proportion across both train (16 positives) and test (4 positives) splits" },
      { id: "b", labelMarkdown: "It oversamples the minority class via SMOTE automatically" },
      { id: "c", labelMarkdown: "It standardizes numeric columns to zero mean before splitting" },
      { id: "d", labelMarkdown: "It guarantees zero overfitting during model fitting" },
    ],
    correctOptionId: "a",
    hints: {
      tier1Concept: "Stratification splits independently within each label stratum.",
      tier2Pseudocode: "980 * 0.2 = 196 negatives in test; 20 * 0.2 = 4 positives in test.",
      tier3CodeDiff:
        "+ X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)",
    },
    explanationMarkdown:
      "Without `stratify=y`, random sampling on small minority classes risks placing zero positive examples in the test split. Stratification preserves exact class ratios.",
  },
  {
    id: "py-06-onehot-leakage",
    moduleSlug: "data-splitting-leakage",
    track: "explore-python",
    title: "One-Hot Encoding Without Leakage",
    kind: "mcq",
    difficulty: "intermediate",
    promptMarkdown:
      "Which preprocessing workflow prevents category leakage and runtime crashes when an unseen category appears in the test set?",
    options: [
      {
        id: "a",
        labelMarkdown:
          "Fit `OneHotEncoder(handle_unknown='ignore')` inside a `Pipeline` on `X_train` only, then call `.transform(X_test)`",
      },
      {
        id: "b",
        labelMarkdown: "Run `pd.get_dummies(full_df)` before splitting into train and test",
      },
      {
        id: "c",
        labelMarkdown: "Fit `OneHotEncoder()` separately on `X_train` and `X_test`",
      },
      {
        id: "d",
        labelMarkdown: "Sort categories alphabetically on `X_test` before fitting `X_train`",
      },
    ],
    correctOptionId: "a",
    hints: {
      tier1Concept: "Never inspect test-set category vocabularies before splitting; handle unknown categories gracefully.",
      tier2Pseudocode: "Split -> fit encoder on train -> transform test with handle_unknown='ignore'.",
      tier3CodeDiff: "+ enc = OneHotEncoder(handle_unknown='ignore')\n+ pipe = make_pipeline(enc, clf).fit(X_train, y_train)",
    },
    explanationMarkdown:
      "Running `get_dummies` on the concatenated frame reveals test categories during training, while fitting separately misaligns columns. Fitting `OneHotEncoder(handle_unknown='ignore')` on train alone ensures identical schema and zero leakage.",
  },
  {
    id: "py-07-covariance",
    moduleSlug: "exploratory-statistics",
    track: "explore-python",
    title: "Sample Covariance Matrix Entry",
    kind: "math-derivation",
    difficulty: "intermediate",
    promptMarkdown:
      "Given three bivariate observations $X = \\begin{bmatrix} 1 & 2 \\\\ 3 & 6 \\\\ 5 & 10 \\end{bmatrix}$, compute the unbiased sample covariance $\\Sigma_{12} = \\frac{1}{N - 1} \\sum_{i=1}^N (x_{i1} - \\bar{x}_1)(x_{i2} - \\bar{x}_2)$.",
    expectedNumericValue: 8.0,
    tolerance: 1e-4,
    expectedLatexHint: "\\Sigma_{12} = \\frac{(-2)(-4) + (0)(0) + (2)(4)}{3 - 1}",
    hints: {
      tier1Concept: "First compute column means, center each row, then sum cross-products divided by N - 1.",
      tier2Pseudocode: "mean_x1 = (1+3+5)/3 = 3\nmean_x2 = (2+6+10)/3 = 6\nCentered rows: [-2,-4], [0,0], [2,4]",
      tier3CodeDiff: "+ import numpy as np\n+ X = np.array([[1,2],[3,6],[5,10]])\n+ print(np.cov(X, rowvar=False)[0, 1])  # 8.0",
    },
    explanationMarkdown:
      "Column means are $\\bar{x}_1 = 3$ and $\\bar{x}_2 = 6$. Centered pairs are $(-2,-4), (0,0), (2,4)$. Cross-product sum is $8 + 0 + 8 = 16$. Dividing by $N - 1 = 2$ gives $\\Sigma_{12} = 8.0$.",
  },
  {
    id: "py-08-missing-diagnostics",
    moduleSlug: "pandas-data-cleaning",
    track: "explore-python",
    title: "Missing Value Density Diagnostic",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "A dataset table has $4$ rows and $5$ feature columns ($20$ total cells). Three cells contain missing `NaN` values (`row 0 col 2`, `row 2 col 1`, `row 3 col 4`). What percentage of total cells are missing (enter a number between 0 and 100)?",
    expectedNumericValue: 15.0,
    tolerance: 1e-4,
    expectedLatexHint: "\\text{Missing \\%} = \\frac{3}{4 \\times 5} \\times 100",
    hints: {
      tier1Concept: "Divide total missing entries by total cells (rows times columns) and multiply by 100.",
      tier2Pseudocode: "total_cells = 4 * 5 = 20\npct = (3 / 20) * 100",
      tier3CodeDiff: "+ pct = (df.isna().sum().sum() / df.size) * 100",
    },
    explanationMarkdown:
      "With $3$ missing entries out of $4 \\times 5 = 20$ total cells, the missingness rate is $(3 / 20) \\times 100 = 15.0\\%$.",
  },

  // Track 02: Optimize Code (8 problems)
  {
    id: "opt-01-mse-deriv",
    moduleSlug: "multivariate-calculus-gradients",
    track: "optimize-code",
    title: "Partial Derivative of MSE Loss",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "Consider scalar linear prediction $\\hat{y}_i = w x_i$ and Mean Squared Error $L(w) = \\frac{1}{N} \\sum_{i=1}^N (w x_i - y_i)^2$. For pairs $(x_1=2, y_1=4)$ and $(x_2=4, y_2=10)$, compute $\\frac{dL}{dw}$ evaluated at $w = 2.0$.",
    expectedNumericValue: -8.0,
    tolerance: 1e-4,
    expectedLatexHint: "\\frac{dL}{dw} = \\frac{2}{N} \\sum_{i=1}^{N} (w x_i - y_i) x_i",
    hints: {
      tier1Concept: "Apply the chain rule to each squared residual term $(w x_i - y_i)^2$.",
      tier2Pseudocode: "r1 = 2*2 - 4 = 0\nr2 = 2*4 - 10 = -2\ngrad = (2/2) * (0*2 + (-2)*4)",
      tier3CodeDiff: "+ x = np.array([2.0, 4.0]); y = np.array([4.0, 10.0]); w = 2.0\n+ print((2 / len(x)) * np.sum((w * x - y) * x))  # -8.0",
    },
    explanationMarkdown:
      "Residuals at $w=2$ are $r_1 = 4 - 4 = 0$ and $r_2 = 8 - 10 = -2$. Then $\\frac{dL}{dw} = \\frac{2}{2}(0 \\cdot 2 + (-2) \\cdot 4) = -8.0$.",
  },
  {
    id: "opt-02-lr-divergence",
    moduleSlug: "gradient-descent-optimization",
    track: "optimize-code",
    title: "Learning Rate Divergence Bound",
    kind: "mcq",
    difficulty: "intermediate",
    promptMarkdown:
      "Consider minimizing $f(w) = 5 w^2$ via gradient descent $w_{t+1} = w_t - \\eta f'(w_t)$ starting at $w_0 = 1.0$. Which learning rate $\\eta$ causes $w_t$ to diverge ($|w_t| \\to \\infty$)?",
    options: [
      { id: "a", labelMarkdown: "$\\eta = 0.25$" },
      { id: "b", labelMarkdown: "$\\eta = 0.05$" },
      { id: "c", labelMarkdown: "$\\eta = 0.10$" },
      { id: "d", labelMarkdown: "$\\eta = 0.15$" },
    ],
    correctOptionId: "a",
    hints: {
      tier1Concept: "Here $f'(w) = 10w$, so $w_{t+1} = (1 - 10\\eta) w_t$.",
      tier2Pseudocode: "Convergence requires |1 - 10 * lr| < 1, meaning 0 < lr < 0.2.",
      tier3CodeDiff: "+ for lr in [0.05, 0.10, 0.15, 0.25]: print(lr, abs(1 - 10*lr))",
    },
    explanationMarkdown:
      "Since $f''(w) = 10 = L$, the stability ceiling is $\\eta < 2/L = 0.2$. At $\\eta = 0.25$, $|1 - 10(0.25)| = 1.5 > 1$, so iterates alternate signs and grow exponentially.",
  },
  {
    id: "opt-03-batch-gd",
    moduleSlug: "gradient-descent-optimization",
    track: "optimize-code",
    title: "Implement Batch Gradient Descent",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `gradient_descent(X, y, lr=0.05, epochs=200)` minimizing $\\frac{1}{N}\\|Xw - y\\|_2^2$ starting from zero weights `np.zeros(X.shape[1])`. Return the final weight vector `w`.",
    starterCode: `import numpy as np

def gradient_descent(X: np.ndarray, y: np.ndarray, lr: float = 0.05, epochs: int = 200) -> np.ndarray:
    # Minimize MSE loss using batch gradient descent
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Recovers exact linear weights on noiseless plane",
        assertionCode:
          "X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0], [2.0, 1.0]])\ny = 2.0 * X[:, 0] - 1.0 * X[:, 1]\nw = gradient_descent(X, y, lr=0.1, epochs=300)\nassert np.allclose(w, [2.0, -1.0], atol=1e-2)",
      },
      {
        id: "tc-2",
        description: "Handles 3-feature linear target",
        assertionCode:
          "rng = np.random.default_rng(1)\nX = rng.normal(size=(50, 3))\ntrue_w = np.array([1.5, -0.5, 3.0])\ny = X @ true_w\nw = gradient_descent(X, y, lr=0.1, epochs=200)\nassert np.allclose(w, true_w, atol=1e-2)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept:
        "The MSE gradient with respect to `w` is `(2.0 / len(X)) * (X.T @ (X @ w - y))`.",
      tier2Pseudocode:
        "w = zeros(X.shape[1])\nfor epoch in range(epochs):\n  grad = (2 / N) * X.T @ (X @ w - y)\n  w = w - lr * grad",
      tier3CodeDiff:
        "  def gradient_descent(X: np.ndarray, y: np.ndarray, lr: float = 0.05, epochs: int = 200) -> np.ndarray:\n-     pass\n+     w = np.zeros(X.shape[1], dtype=np.float64)\n+     n = len(X)\n+     for _ in range(epochs):\n+         grad = (2.0 / n) * (X.T @ (X @ w - y))\n+         w = w - lr * grad\n+     return w",
    },
    explanationMarkdown:
      "Vectorizing `X.T @ (X @ w - y)` accumulates all sample gradients simultaneously and converges directly to the least-squares solution.",
  },
  {
    id: "opt-04-l2-grad",
    moduleSlug: "loss-functions-regularization",
    track: "optimize-code",
    title: "L2 Regularization Gradient Derivation",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "Given the scalar regularized objective $J(w) = (w - 3)^2 + \\lambda w^2$ with $\\lambda = 0.5$, evaluate the derivative $\\frac{dJ}{dw}$ at $w = 4.0$.",
    expectedNumericValue: 6.0,
    tolerance: 1e-4,
    expectedLatexHint: "\\frac{dJ}{dw} = 2(w - 3) + 2\\lambda w",
    hints: {
      tier1Concept: "Differentiate both the squared error term and the L2 penalty linearly.",
      tier2Pseudocode: "2*(4 - 3) + 2*(0.5)*(4)",
      tier3CodeDiff: "+ w, lam = 4.0, 0.5\n+ print(2*(w - 3) + 2*lam*w)  # 6.0",
    },
    explanationMarkdown:
      "$\\frac{dJ}{dw} = 2(w - 3) + 2\\lambda w$. Substituting $w=4$ and $\\lambda=0.5$ gives $2(1) + 1(4) = 6.0$.",
  },
  {
    id: "opt-05-logsumexp",
    moduleSlug: "loss-functions-regularization",
    track: "optimize-code",
    title: "Numerically Stable Softmax (Log-Sum-Exp)",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `stable_softmax(logits)` supporting 1D `(C,)` or 2D `(B, C)` arrays without overflowing when logits reach `1e4`.",
    starterCode: `import numpy as np

def stable_softmax(logits: np.ndarray) -> np.ndarray:
    # Subtract max along last axis before exp
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Extreme logits do not yield NaN or inf",
        assertionCode:
          "z = np.array([10000.0, 10001.0, 9999.0])\np = stable_softmax(z)\nassert np.all(np.isfinite(p))\nassert np.isclose(p.sum(), 1.0, atol=1e-6)\nassert p[1] > p[0] > p[2]",
      },
      {
        id: "tc-2",
        description: "2D batch softmax sums to 1 per row",
        assertionCode:
          "Z = np.array([[500.0, 500.0], [-500.0, -499.0]])\nP = stable_softmax(Z)\nassert P.shape == (2, 2)\nassert np.allclose(P.sum(axis=-1), [1.0, 1.0])\nassert np.isclose(P[0, 0], 0.5)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept:
        "Shift logits by subtracting `np.max(logits, axis=-1, keepdims=True)` prior to `np.exp`.",
      tier2Pseudocode:
        "m = max(logits, axis=-1, keepdims=True)\nexps = exp(logits - m)\nreturn exps / sum(exps, axis=-1, keepdims=True)",
      tier3CodeDiff:
        "  def stable_softmax(logits: np.ndarray) -> np.ndarray:\n-     pass\n+     shifted = logits - np.max(logits, axis=-1, keepdims=True)\n+     exps = np.exp(shifted)\n+     return exps / np.sum(exps, axis=-1, keepdims=True)",
    },
    explanationMarkdown:
      "Subtracting the per-row maximum makes the largest exponent equal to `0`, bounding every exponential cleanly inside `(0, 1]`.",
  },
  {
    id: "opt-06-roc-auc",
    moduleSlug: "complexity-validation-tuning",
    track: "optimize-code",
    title: "ROC-AUC Pairwise Ranking Score",
    kind: "math-derivation",
    difficulty: "intermediate",
    promptMarkdown:
      "A binary classifier produces ground-truth labels `y = [1, 1, 0, 0]` and probability scores `s = [0.9, 0.4, 0.7, 0.2]`. Using the pairwise ranking formula, compute the exact ROC-AUC.",
    expectedNumericValue: 0.75,
    tolerance: 1e-4,
    expectedLatexHint: "\\text{AUC} = \\frac{1}{|\\mathcal{P}||\\mathcal{N}|} \\sum_{p \\in \\mathcal{P}} \\sum_{n \\in \\mathcal{N}} \\mathbb{I}(s_p > s_n)",
    hints: {
      tier1Concept: "Count how many (positive, negative) score pairs have score(pos) > score(neg), divided by total pairs.",
      tier2Pseudocode: "Positives: 0.9, 0.4; Negatives: 0.7, 0.2\nPairs: (0.9,0.7) win, (0.9,0.2) win, (0.4,0.7) loss, (0.4,0.2) win.",
      tier3CodeDiff: "+ from sklearn.metrics import roc_auc_score\n+ print(roc_auc_score([1,1,0,0], [0.9,0.4,0.7,0.2]))  # 0.75",
    },
    explanationMarkdown:
      "Out of $2 \\times 2 = 4$ positive-negative pairs, 3 satisfy $s_p > s_n$ (`(0.9, 0.7)`, `(0.9, 0.2)`, `(0.4, 0.2)`), giving $\\text{AUC} = 3/4 = 0.75$.",
  },
  {
    id: "opt-07-f1-imbalance",
    moduleSlug: "complexity-validation-tuning",
    track: "optimize-code",
    title: "F1-Score Under Class Imbalance",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "An anomaly detector yields $TP = 18$, $FP = 6$, $FN = 12$, and $TN = 464$. Compute the $F_1$ score rounded to 4 decimal places.",
    expectedNumericValue: 0.6667,
    tolerance: 1e-3,
    expectedLatexHint: "F_1 = \\frac{2 \\cdot TP}{2 \\cdot TP + FP + FN}",
    hints: {
      tier1Concept: "Compute Precision = TP/(TP+FP) and Recall = TP/(TP+FN), then take their harmonic mean.",
      tier2Pseudocode: "P = 18/24 = 0.75, R = 18/30 = 0.60\nF1 = 2 * 18 / (36 + 6 + 12) = 36 / 54",
      tier3CodeDiff: "+ tp, fp, fn = 18, 6, 12\n+ print(round(2*tp / (2*tp + fp + fn), 4))  # 0.6667",
    },
    explanationMarkdown:
      "Notice `TN = 464` does not enter Precision, Recall, or $F_1$. Substituting gives $F_1 = \\frac{2(18)}{36 + 6 + 12} = \\frac{36}{54} \\approx 0.6667$.",
  },
  {
    id: "opt-08-pca-variance",
    moduleSlug: "linear-algebra-matrices",
    track: "optimize-code",
    title: "PCA Explained Variance Ratio",
    kind: "math-derivation",
    difficulty: "intermediate",
    promptMarkdown:
      "After centering data matrix $X_c$, Singular Value Decomposition yields singular values $\\sigma = [6, 3, 2, 1]$. What fraction of total variance is explained by the first principal component (`PC1`)?",
    expectedNumericValue: 0.72,
    tolerance: 1e-4,
    expectedLatexHint: "\\text{Ratio}_1 = \\frac{\\sigma_1^2}{\\sum_{j=1}^4 \\sigma_j^2}",
    hints: {
      tier1Concept: "Explained variance is proportional to the squared singular values, not the unsquared singular values.",
      tier2Pseudocode: "squares = [36, 9, 4, 1], sum = 50\nratio_1 = 36 / 50",
      tier3CodeDiff: "+ s = np.array([6, 3, 2, 1])\n+ print((s[0]**2) / np.sum(s**2))  # 0.72",
    },
    explanationMarkdown:
      "Eigenvalues of the covariance matrix scale with $\\sigma_j^2$: $6^2 + 3^2 + 2^2 + 1^2 = 36 + 9 + 4 + 1 = 50$. Hence PC1 captures $36 / 50 = 0.72$.",
  },

  // Track 03: Harness AI (8 problems)
  {
    id: "ai-01-logreg-scratch",
    moduleSlug: "classical-ml-linear-logistic",
    track: "harness-ai",
    title: "Logistic Regression Step from Scratch",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `logistic_step(X, y, w, b, lr)` performing one gradient descent update on Binary Cross-Entropy loss $\\mathcal{L} = -\\frac{1}{N} \\sum [y \\log \\hat{p} + (1-y)\\log(1-\\hat{p})]$, returning `(new_w, new_b)`.",
    starterCode: `import numpy as np

def logistic_step(X: np.ndarray, y: np.ndarray, w: np.ndarray, b: float, lr: float) -> tuple[np.ndarray, float]:
    # Return updated (w, b) after one BCE gradient step
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Exact gradient step at zero weights",
        assertionCode:
          "X = np.array([[2.0, 0.0], [0.0, 2.0]])\ny = np.array([1.0, 0.0])\nw = np.array([0.0, 0.0])\nnew_w, new_b = logistic_step(X, y, w, 0.0, 0.5)\nassert np.allclose(new_w, [0.25, -0.25], atol=1e-4)\nassert np.isclose(new_b, 0.0, atol=1e-4)",
      },
      {
        id: "tc-2",
        description: "Handles non-zero initial bias",
        assertionCode:
          "X = np.array([[1.0], [-1.0]])\ny = np.array([1.0, 0.0])\nw = np.array([0.5])\nnew_w, new_b = logistic_step(X, y, w, 0.2, 0.1)\np = 1.0 / (1.0 + np.exp(-(X @ w + 0.2)))\nexp_w = w - 0.1 * (X.T @ (p - y)) / 2\nexp_b = 0.2 - 0.1 * np.mean(p - y)\nassert np.allclose(new_w, exp_w, atol=1e-5)\nassert np.isclose(new_b, exp_b, atol=1e-5)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept: "With sigmoid activation, BCE gradient simplifies cleanly to `err = p - y`.",
      tier2Pseudocode: "p = 1 / (1 + exp(-(X @ w + b)))\nerr = p - y\nnew_w = w - lr * (X.T @ err) / len(X)",
      tier3CodeDiff:
        "  def logistic_step(X, y, w, b, lr):\n-     pass\n+     p = 1.0 / (1.0 + np.exp(-np.clip(X @ w + b, -40, 40)))\n+     err = p - y\n+     new_w = w - lr * (X.T @ err) / len(X)\n+     new_b = float(b - lr * np.mean(err))\n+     return new_w, new_b",
    },
    explanationMarkdown:
      "Combining the derivative of Binary Cross-Entropy with the sigmoid derivative cancels the $\\sigma(z)(1-\\sigma(z))$ denominator, leaving $\\nabla_w \\mathcal{L} = \\frac{1}{N} X^T(\\hat{p} - y)$.",
  },
  {
    id: "ai-02-gini",
    moduleSlug: "trees-ensembles-clustering",
    track: "harness-ai",
    title: "Decision Tree Gini Impurity",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "A decision tree node contains $6$ positive examples and $4$ negative examples. Calculate its Gini impurity $G = 1 - \\sum_c p_c^2$.",
    expectedNumericValue: 0.48,
    tolerance: 1e-4,
    expectedLatexHint: "G = 1 - (0.6^2 + 0.4^2)",
    hints: {
      tier1Concept: "Convert counts to class proportions summing to 1, then square and sum.",
      tier2Pseudocode: "p1 = 6/10 = 0.6, p0 = 4/10 = 0.4\nG = 1 - (0.36 + 0.16)",
      tier3CodeDiff: "+ p1, p0 = 0.6, 0.4\n+ print(1 - (p1**2 + p0**2))  # 0.48",
    },
    explanationMarkdown:
      "$G = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48$.",
  },
  {
    id: "ai-03-kmeans-centroid",
    moduleSlug: "trees-ensembles-clustering",
    track: "harness-ai",
    title: "K-Means Centroid Update Step",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `kmeans_update(X, centroids)` performing one assignment and centroid recomputation step. Return the updated `(K, D)` centroids matrix. If a cluster receives zero points, keep its previous centroid.",
    starterCode: `import numpy as np

def kmeans_update(X: np.ndarray, centroids: np.ndarray) -> np.ndarray:
    # Assign each point in X (N, D) to nearest centroid (K, D), then recompute means
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Updates two centroids cleanly",
        assertionCode:
          "X = np.array([[0.0, 0.0], [2.0, 0.0], [10.0, 10.0], [12.0, 10.0]])\nc = np.array([[0.5, 1.0], [9.0, 9.0]])\nnew_c = kmeans_update(X, c)\nassert np.allclose(new_c, [[1.0, 0.0], [11.0, 10.0]], atol=1e-4)",
      },
      {
        id: "tc-2",
        description: "Preserves empty cluster centroid",
        assertionCode:
          "X = np.array([[0.0, 0.0], [0.2, 0.2]])\nc = np.array([[0.0, 0.0], [50.0, 50.0]])\nnew_c = kmeans_update(X, c)\nassert np.allclose(new_c, [[0.1, 0.1], [50.0, 50.0]], atol=1e-4)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept: "Compute distances of shape `(N, K)`, take `argmin(axis=1)`, then average points per cluster index.",
      tier2Pseudocode:
        "dists = norm(X[:, None, :] - centroids[None, :, :], axis=-1)\nlabels = dists.argmin(axis=1)\nfor k in range(K): if any(labels==k): new_c[k] = X[labels==k].mean(axis=0)",
      tier3CodeDiff:
        "  def kmeans_update(X: np.ndarray, centroids: np.ndarray) -> np.ndarray:\n-     pass\n+     dists = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=-1)\n+     labels = dists.argmin(axis=1)\n+     out = centroids.copy()\n+     for k in range(len(centroids)):\n+         mask = labels == k\n+         if np.any(mask):\n+             out[k] = X[mask].mean(axis=0)\n+     return out",
    },
    explanationMarkdown:
      "Vectorized Euclidean distances assign every point in parallel, and guarding `np.any(mask)` prevents `NaN` from empty clusters.",
  },
  {
    id: "ai-04-conv2d-dim",
    moduleSlug: "convolutional-networks",
    track: "harness-ai",
    title: "2D Convolution & Pooling Output Dimension",
    kind: "math-derivation",
    difficulty: "foundational",
    promptMarkdown:
      "An image feature map of spatial size $64 \\times 64$ passes through a `Conv2D` layer with kernel $K = 5$, zero-padding $P = 2$, and stride $S = 2$, followed immediately by a $2 \\times 2$ `MaxPool2D` layer with stride $2$ and padding $0$. What is the final spatial height (or width)?",
    expectedNumericValue: 16,
    tolerance: 1e-4,
    expectedLatexHint: "O_1 = \\left\\lfloor \\frac{64 - 5 + 2(2)}{2} \\right\\rfloor + 1, \\quad O_2 = \\left\\lfloor \\frac{O_1 - 2}{2} \\right\\rfloor + 1",
    hints: {
      tier1Concept: "Apply the spatial output formula twice sequentially.",
      tier2Pseudocode: "After Conv2D: floor((64 - 5 + 4)/2) + 1 = 31 + 1 = 32\nAfter MaxPool: floor((32 - 2)/2) + 1 = 16",
      tier3CodeDiff: "+ o1 = (64 - 5 + 4) // 2 + 1\n+ o2 = (o1 - 2) // 2 + 1\n+ print(o2)  # 16",
    },
    explanationMarkdown:
      "The convolution outputs $\\lfloor 63 / 2 \\rfloor + 1 = 32$. Subsequent $2 \\times 2$ pooling with stride $2$ halves $32$ to $16$.",
  },
  {
    id: "ai-05-relu-backprop",
    moduleSlug: "neural-networks-backprop",
    track: "harness-ai",
    title: "Backpropagation Through a ReLU Layer",
    kind: "coding",
    difficulty: "intermediate",
    promptMarkdown:
      "Implement `relu_backward(dout, z)` returning the gradient $\\frac{\\partial \\mathcal{L}}{\\partial z}$ given upstream gradient `dout` and pre-activation array `z`.",
    starterCode: `import numpy as np

def relu_backward(dout: np.ndarray, z: np.ndarray) -> np.ndarray:
    # Zero gradient where z <= 0, pass dout unchanged where z > 0
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Masks negative pre-activations cleanly",
        assertionCode:
          "z = np.array([[-1.2, 0.0, 2.5], [0.4, -0.1, 3.0]])\ndout = np.array([[5.0, 4.0, 3.0], [2.0, 1.0, 6.0]])\ndz = relu_backward(dout, z)\nassert np.allclose(dz, [[0.0, 0.0, 3.0], [2.0, 0.0, 6.0]])",
      },
      {
        id: "tc-2",
        description: "Does not mutate caller dout array",
        assertionCode:
          "z = np.array([-2.0, 2.0])\ndout = np.array([10.0, 10.0])\ndz = relu_backward(dout, z)\nassert dout[0] == 10.0 and dz[0] == 0.0",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept: "The local derivative of max(0, z) is 1 where z > 0 and 0 elsewhere.",
      tier2Pseudocode: "return dout * (z > 0)",
      tier3CodeDiff:
        "  def relu_backward(dout: np.ndarray, z: np.ndarray) -> np.ndarray:\n-     pass\n+     return np.where(z > 0, dout, 0.0)",
    },
    explanationMarkdown:
      "Using `np.where(z > 0, dout, 0.0)` returns a fresh array matching `dout` where pre-activations are positive and zeroing inactive neurons.",
  },
  {
    id: "ai-06-attention-matmul",
    moduleSlug: "transformers-self-attention",
    track: "harness-ai",
    title: "Scaled Dot-Product Attention",
    kind: "coding",
    difficulty: "olympiad",
    promptMarkdown:
      "Implement `scaled_dot_product_attention(Q, K, V)` for matrices `Q` `(T, d_k)`, `K` `(T, d_k)`, and `V` `(T, d_v)`. Return the `(T, d_v)` context matrix.",
    starterCode: `import numpy as np

def scaled_dot_product_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:
    # Compute softmax((Q @ K.T) / sqrt(d_k)) @ V
    pass
`,
    testCases: [
      {
        id: "tc-1",
        description: "Uniform keys produce mean of values",
        assertionCode:
          "Q = np.zeros((2, 4))\nK = np.zeros((2, 4))\nV = np.array([[2.0, 4.0], [6.0, 8.0]])\nout = scaled_dot_product_attention(Q, K, V)\nassert out.shape == (2, 2)\nassert np.allclose(out, [[4.0, 6.0], [4.0, 6.0]], atol=1e-5)",
      },
      {
        id: "tc-2",
        description: "Scaled alignment matches reference softmax",
        assertionCode:
          "rng = np.random.default_rng(3)\nQ = rng.normal(size=(3, 8))\nK = rng.normal(size=(3, 8))\nV = rng.normal(size=(3, 5))\nout = scaled_dot_product_attention(Q, K, V)\ns = (Q @ K.T) / np.sqrt(8)\ns -= s.max(axis=-1, keepdims=True)\nw = np.exp(s) / np.exp(s).sum(axis=-1, keepdims=True)\nassert np.allclose(out, w @ V, atol=1e-5)",
        hidden: true,
      },
    ],
    hints: {
      tier1Concept: "Scale `Q @ K.T` by `np.sqrt(K.shape[-1])` before applying row-wise stable softmax.",
      tier2Pseudocode:
        "scores = (Q @ K.T) / sqrt(K.shape[-1])\nscores -= max(scores, axis=-1, keepdims=True)\nweights = exp(scores) / sum(exp(scores), axis=-1, keepdims=True)\nreturn weights @ V",
      tier3CodeDiff:
        "  def scaled_dot_product_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:\n-     pass\n+     d_k = K.shape[-1]\n+     scores = (Q @ K.T) / np.sqrt(d_k)\n+     shifted = scores - np.max(scores, axis=-1, keepdims=True)\n+     exps = np.exp(shifted)\n+     weights = exps / np.sum(exps, axis=-1, keepdims=True)\n+     return weights @ V",
    },
    explanationMarkdown:
      "Dividing by $\\sqrt{d_k}$ keeps dot-product variance near 1 before row-wise softmax normalizes attention weights across keys.",
  },
  {
    id: "ai-07-bias-variance",
    moduleSlug: "olympiad-ai-patterns",
    track: "harness-ai",
    title: "Diagnosing Bias vs Variance Curves",
    kind: "mcq",
    difficulty: "intermediate",
    promptMarkdown:
      "During neural network training, training loss drops steadily from `1.20` to `0.03`, while validation loss drops to `0.38` at epoch 18 and then climbs steadily to `0.89` by epoch 60. Which diagnosis and remediation is correct?",
    options: [
      { id: "a", labelMarkdown: "High variance (overfitting); apply weight decay, dropout, or early stopping around epoch 18" },
      { id: "b", labelMarkdown: "High bias (underfitting); double hidden layer width and remove regularization" },
      { id: "c", labelMarkdown: "Vanishing gradients; increase learning rate tenfold" },
      { id: "d", labelMarkdown: "Data leakage; shuffle validation labels every epoch" },
    ],
    correctOptionId: "a",
    hints: {
      tier1Concept: "Compare training error to the Bayes/acceptable target error, then check the train-to-validation generalization gap.",
      tier2Pseudocode: "Train loss (0.03) is very low, validation loss rises after epoch 18 -> overfitting.",
      tier3CodeDiff: "+ Add L2 weight decay or EarlyStopping(patience=5) monitoring val_loss.",
    },
    explanationMarkdown:
      "Near-zero training error alongside diverging validation loss indicates the network memorized training noise (high variance).",
  },
  {
    id: "ai-08-olympiad-chain",
    moduleSlug: "olympiad-ai-patterns",
    track: "harness-ai",
    title: "IOAI Multi-Step MLP Forward Pass",
    kind: "math-derivation",
    difficulty: "olympiad",
    promptMarkdown:
      "Given input vector $x = [2.0, -1.0]$, hidden weight matrix $W_1 = \\begin{bmatrix} 1.0 & -1.0 \\\\ 0.5 & 2.0 \\end{bmatrix}$, bias $b_1 = [0.0, 1.0]$ with **ReLU** hidden activation, and output weights $W_2 = [1.5, -0.5]^T$ with bias $b_2 = 0.25$, compute the final scalar output $y = \\text{ReLU}(x W_1 + b_1) W_2 + b_2$.",
    diagram: {
      id: "ioai-mlp-chain",
      caption: "Architecture schematic: 2-input -> ReLU(x W1 + b1) -> linear output y.",
      svgMarkup: `<svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg" fill="none">
  <circle cx="70" cy="52" r="22" stroke="currentColor" stroke-width="1.5"/>
  <text x="70" y="56" text-anchor="middle" fill="currentColor" font-size="12" font-family="monospace">x1=2</text>
  <circle cx="70" cy="128" r="22" stroke="currentColor" stroke-width="1.5"/>
  <text x="70" y="132" text-anchor="middle" fill="currentColor" font-size="12" font-family="monospace">x2=-1</text>
  <line x1="92" y1="52" x2="228" y2="52" stroke="currentColor" stroke-width="1.3"/>
  <line x1="92" y1="52" x2="228" y2="128" stroke="currentColor" stroke-width="1.3"/>
  <line x1="92" y1="128" x2="228" y2="52" stroke="currentColor" stroke-width="1.3"/>
  <line x1="92" y1="128" x2="228" y2="128" stroke="currentColor" stroke-width="1.3"/>
  <rect x="230" y="28" width="120" height="48" rx="8" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <text x="290" y="50" text-anchor="middle" fill="currentColor" font-size="12" font-family="serif">h1 = ReLU(z1)</text>
  <text x="290" y="66" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">b1=0.0</text>
  <rect x="230" y="104" width="120" height="48" rx="8" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <text x="290" y="126" text-anchor="middle" fill="currentColor" font-size="12" font-family="serif">h2 = ReLU(z2)</text>
  <text x="290" y="142" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">b2=1.0</text>
  <line x1="350" y1="52" x2="466" y2="90" stroke="var(--accent-primary)" stroke-width="1.5"/>
  <line x1="350" y1="128" x2="466" y2="90" stroke="currentColor" stroke-width="1.3"/>
  <rect x="468" y="64" width="108" height="52" rx="8" stroke="currentColor" stroke-width="1.5"/>
  <text x="522" y="88" text-anchor="middle" fill="currentColor" font-size="13" font-family="serif">Output y</text>
  <text x="522" y="104" text-anchor="middle" fill="currentColor" font-size="11" font-family="monospace">b_out=0.25</text>
</svg>`,
    },
    expectedNumericValue: 2.5,
    tolerance: 1e-4,
    expectedLatexHint: "z_1 = [2(1)+(-1)(0.5)+0, \\; 2(-1)+(-1)(2)+1] = [1.5, -3.0]",
    hints: {
      tier1Concept: "Evaluate hidden pre-activations z1 first, apply max(0, z1), then take the dot product with W2 plus b2.",
      tier2Pseudocode: "z1[0] = 2*1 + (-1)*0.5 + 0 = 1.5 -> ReLU = 1.5\nz1[1] = 2*(-1) + (-1)*2 + 1 = -3.0 -> ReLU = 0.0\ny = 1.5*1.5 + 0*(-0.5) + 0.25",
      tier3CodeDiff: "+ import numpy as np\n+ x = np.array([2.0, -1.0]); W1 = np.array([[1.0,-1.0],[0.5,2.0]]); b1 = np.array([0.0,1.0])\n+ h = np.maximum(0.0, x @ W1 + b1)\n+ print(h @ np.array([1.5, -0.5]) + 0.25)  # 2.5",
    },
    explanationMarkdown:
      "Hidden pre-activations are $z_1 = [1.5, -3.0]$. After ReLU, $h = [1.5, 0.0]$. Then $y = 1.5(1.5) + 0(-0.5) + 0.25 = 2.25 + 0.25 = 2.5$.",
  },
  // Auto-restored curriculum problems from Epoch manifest
  {
    "id": "curr-python-memory-vectors",
    "moduleSlug": "python-memory-vectors",
    "track": "explore-python",
    "title": "1.1 Model Memori & Operasi Vektor Python",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **1.1 Model Memori & Operasi Vektor Python** so all automated assertions pass.",
    "starterCode": "def find_parity_pairs(numbers: list[int]) -> tuple[int, int]:\n    # Hitung jumlah bilangan genap dan ganjil dalam list\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert find_parity_pairs([1, 2, 3, 4, 5, 6]) == (3, 3)",
        "assertionCode": "assert find_parity_pairs([1, 2, 3, 4, 5, 6]) == (3, 3)"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert find_parity_pairs([2, 4, 6]) == (3, 0)",
        "assertionCode": "assert find_parity_pairs([2, 4, 6]) == (3, 0)"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert find_parity_pairs([]) == (0, 0)",
        "assertionCode": "assert find_parity_pairs([]) == (0, 0)"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert find_parity_pairs([1, 2, 3, 4, 5, 6]) == (3, 3)"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 1.1 Model Memori & Operasi Vektor Python."
  },
  {
    "id": "curr-py-bigo-complexity",
    "moduleSlug": "py-bigo-complexity",
    "track": "explore-python",
    "title": "Big-O Complexity & Data Structures Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Berapa kompleksitas waktu rata-rata operasi pencarian kunci pada Python dictionary (hash map)?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "$\\mathcal{O}(1)$ (Konstan)"
      },
      {
        "id": "b",
        "labelMarkdown": "$\\mathcal{O}(\\log N)$ (Logaritmik)"
      },
      {
        "id": "c",
        "labelMarkdown": "$\\mathcal{O}(N)$ (Linear)"
      },
      {
        "id": "d",
        "labelMarkdown": "$\\mathcal{O}(N^2)$ (Kuadratik)"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Dictionary pada Python diimplementasikan menggunakan hash table dengan resolusi collision open addressing, memberikan kompleksitas waktu rat"
    },
    "explanationMarkdown": "Dictionary pada Python diimplementasikan menggunakan hash table dengan resolusi collision open addressing, memberikan kompleksitas waktu rata-rata $\\mathcal{O}(1)$ untuk operasi lookup dan insertion."
  },
  {
    "id": "curr-cs50p-functions-variables",
    "moduleSlug": "cs50p-functions-variables",
    "track": "explore-python",
    "title": "[CS50P 00] Functions & Variables Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Pada fungsi print() di Python, apa fungsi dari parameter bernama end= (misal: print('Halo', end=' '))?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Menentukan karakter yang dicetak di akhir pemanggilan print (bawaannya adalah newline '\\n')"
      },
      {
        "id": "b",
        "labelMarkdown": "Menghapus spasi di awal string"
      },
      {
        "id": "c",
        "labelMarkdown": "Membuat teks dicetak dengan huruf kapital"
      },
      {
        "id": "d",
        "labelMarkdown": "Menghentikan jalannya program seketika"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Secara default print() menambahkan karakter newline ('\\n') di akhir teks. Mengubah argumen end memungkinkan kita mencetak teks berikutnya di"
    },
    "explanationMarkdown": "Secara default print() menambahkan karakter newline ('\\n') di akhir teks. Mengubah argumen end memungkinkan kita mencetak teks berikutnya di baris yang sama."
  },
  {
    "id": "curr-cs50p-pset-0-einstein",
    "moduleSlug": "cs50p-pset-0-einstein",
    "track": "explore-python",
    "title": "[PSet 0] Einstein & Tip Calculator",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **11.2 Problem Set 0: Einstein (E = mc²) & Tip Calculator** so all automated assertions pass.",
    "starterCode": "def calculate_energy(mass_kg: int) -> int:\n    # E = m * c^2, di mana c = 300_000_000 m/s\n    pass\n\ndef calculate_tip(meal_cost: float, tip_percent: float) -> float:\n    # Hitung nilai tip dibulatkan ke 2 desimal\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert calculate_energy(1) == 1 * (c ** 2)",
        "assertionCode": "assert calculate_energy(1) == 1 * (c ** 2)"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert calculate_energy(2) == 2 * (c ** 2)",
        "assertionCode": "assert calculate_energy(2) == 2 * (c ** 2)"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert calculate_tip(50.0, 15.0) == 7.5",
        "assertionCode": "assert calculate_tip(50.0, 15.0) == 7.5"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert calculate_tip(100.0, 18.0) == 18.0",
        "assertionCode": "assert calculate_tip(100.0, 18.0) == 18.0"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert calculate_energy(1) == 1 * (c ** 2)"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 11.2 Problem Set 0: Einstein (E = mc²) & Tip Calculator."
  },
  {
    "id": "curr-cs50p-conditionals",
    "moduleSlug": "cs50p-conditionals",
    "track": "explore-python",
    "title": "[CS50P 01] Conditionals & Boolean Logic Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Manakah pernyataan di bawah ini yang benar mengenai evaluasi kondisional short-circuit di Python?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Pada ekspresi (A or B), jika A bernilai True maka B tidak akan dievaluasi lagi"
      },
      {
        "id": "b",
        "labelMarkdown": "Python selalu mengevaluasi kedua sisi ekspresi tanpa memedulikan nilai sisi kiri"
      },
      {
        "id": "c",
        "labelMarkdown": "Ekspresi (A and B) selalu mengembalikan nilai string"
      },
      {
        "id": "d",
        "labelMarkdown": "Operator match tidak dapat dipadukan dengan tipe integer"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Python menggunakan short-circuit evaluation: pada 'or', jika operand pertama sudah True, hasil akhir sudah pasti True sehingga operand kedua"
    },
    "explanationMarkdown": "Python menggunakan short-circuit evaluation: pada 'or', jika operand pertama sudah True, hasil akhir sudah pasti True sehingga operand kedua tidak diproses."
  },
  {
    "id": "curr-cs50p-pset-1-deep-thought",
    "moduleSlug": "cs50p-pset-1-deep-thought",
    "track": "explore-python",
    "title": "[PSet 1] Deep Thought & MIME Matcher",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **12.2 Problem Set 1: Deep Thought & File Extensions** so all automated assertions pass.",
    "starterCode": "def is_great_answer(text: str) -> bool:\n    # Periksa apakah teks bernilai 42, forty-two, atau forty two (case-insensitive)\n    pass\n\ndef get_media_type(filename: str) -> str:\n    # Kembalikan MIME type berdasarkan ekstensi berkas\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert is_great_answer('42') is True",
        "assertionCode": "assert is_great_answer('42') is True"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert is_great_answer(' Forty-Two ') is True",
        "assertionCode": "assert is_great_answer(' Forty-Two ') is True"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert is_great_answer('forty two') is True",
        "assertionCode": "assert is_great_answer('forty two') is True"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert is_great_answer('50') is False",
        "assertionCode": "assert is_great_answer('50') is False"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert is_great_answer('42') is True"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 12.2 Problem Set 1: Deep Thought & File Extensions."
  },
  {
    "id": "curr-cs50p-loops",
    "moduleSlug": "cs50p-loops",
    "track": "explore-python",
    "title": "[CS50P 02] Loops & Data Sequences Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Apa output dari range(2, 8, 2) ketika diubah menjadi list?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "[2, 4, 6]"
      },
      {
        "id": "b",
        "labelMarkdown": "[2, 4, 6, 8]"
      },
      {
        "id": "c",
        "labelMarkdown": "[2, 3, 4, 5, 6, 7, 8]"
      },
      {
        "id": "d",
        "labelMarkdown": "[4, 6, 8]"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Fungsi range(start, stop, step) berhenti sebelum mencapai nilai stop (8 tidak termasuk). Dengan step 2, nilainya adalah 2, 4, dan 6."
    },
    "explanationMarkdown": "Fungsi range(start, stop, step) berhenti sebelum mencapai nilai stop (8 tidak termasuk). Dengan step 2, nilainya adalah 2, 4, dan 6."
  },
  {
    "id": "curr-cs50p-pset-2-camelcase",
    "moduleSlug": "cs50p-pset-2-camelcase",
    "track": "explore-python",
    "title": "[PSet 2] camelCase Converter & Twttr",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **13.2 Problem Set 2: camelCase Converter & Twttr** so all automated assertions pass.",
    "starterCode": "def camel_to_snake(camel: str) -> str:\n    # Konversi string camelCase ke snake_case\n    pass\n\ndef shorten(word: str) -> str:\n    # Hapus seluruh huruf vokal (A, E, I, O, U) dari kata masukan\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert camel_to_snake('name') == 'name'",
        "assertionCode": "assert camel_to_snake('name') == 'name'"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert camel_to_snake('firstName') == 'first_name'",
        "assertionCode": "assert camel_to_snake('firstName') == 'first_name'"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert camel_to_snake('preferredFirstName') == 'preferred_fi",
        "assertionCode": "assert camel_to_snake('preferredFirstName') == 'preferred_first_name'"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert shorten('Twitter') == 'Twttr'",
        "assertionCode": "assert shorten('Twitter') == 'Twttr'"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert camel_to_snake('name') == 'name'"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 13.2 Problem Set 2: camelCase Converter & Twttr."
  },
  {
    "id": "curr-cs50p-exceptions",
    "moduleSlug": "cs50p-exceptions",
    "track": "explore-python",
    "title": "[CS50P 03] Exceptions & Error Handling Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Kapan kode di dalam blok else pada konstruksi try-except-else dieksekusi?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Hanya ketika blok try berhasil dieksekusi tanpa memicu exception apa pun"
      },
      {
        "id": "b",
        "labelMarkdown": "Selalu dieksekusi baik terjadi exception maupun tidak"
      },
      {
        "id": "c",
        "labelMarkdown": "Ketika terjadi exception yang tidak tertangani oleh except"
      },
      {
        "id": "d",
        "labelMarkdown": "Hanya ketika pengguna menekan tombol Ctrl+C"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Blok else berjalan secara eksklusif jika dan hanya jika blok try berjalan lancar tanpa memunculkan error sama sekali."
    },
    "explanationMarkdown": "Blok else berjalan secara eksklusif jika dan hanya jika blok try berjalan lancar tanpa memunculkan error sama sekali."
  },
  {
    "id": "curr-cs50p-pset-3-fuel",
    "moduleSlug": "cs50p-pset-3-fuel",
    "track": "explore-python",
    "title": "[PSet 3] Fuel Gauge Validator",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **14.2 Problem Set 3: Fuel Gauge (Pengukur Tangki)** so all automated assertions pass.",
    "starterCode": "def convert(fraction_str: str) -> int:\n    # Parse string X/Y ke persentase integer (0-100)\n    # Lempar ZeroDivisionError jika Y == 0, ValueError jika X > Y atau invalid\n    pass\n\ndef gauge(percentage: int) -> str:\n    # <= 1 -> 'E', >= 99 -> 'F', lainnya -> '{percentage}%'\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert convert('1/4') == 25",
        "assertionCode": "assert convert('1/4') == 25"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert convert('1/2') == 50",
        "assertionCode": "assert convert('1/2') == 50"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert convert('3/4') == 75",
        "assertionCode": "assert convert('3/4') == 75"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert gauge(1) == 'E'",
        "assertionCode": "assert gauge(1) == 'E'"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert convert('1/4') == 25"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 14.2 Problem Set 3: Fuel Gauge (Pengukur Tangki)."
  },
  {
    "id": "curr-cs50p-libraries",
    "moduleSlug": "cs50p-libraries",
    "track": "explore-python",
    "title": "[CS50P 04] Standard Libraries & Modules Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Pada list sys.argv, apa isi dari elemen pertama (indeks 0)?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Nama berkas skrip Python yang sedang dijalankan"
      },
      {
        "id": "b",
        "labelMarkdown": "Argumen pertama yang diketikkan pengguna"
      },
      {
        "id": "c",
        "labelMarkdown": "Versi interpreter Python"
      },
      {
        "id": "d",
        "labelMarkdown": "Path absolut direktori kerja pengguna"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "sys.argv[0] selalu berisi nama skrip yang dieksekusi. Argumen pengguna dimulai dari sys.argv[1]."
    },
    "explanationMarkdown": "sys.argv[0] selalu berisi nama skrip yang dieksekusi. Argumen pengguna dimulai dari sys.argv[1]."
  },
  {
    "id": "curr-cs50p-pset-4-bitcoin",
    "moduleSlug": "cs50p-pset-4-bitcoin",
    "track": "explore-python",
    "title": "[PSet 4] Bitcoin Index & Math Drill",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **15.2 Problem Set 4: Bitcoin Index & Little Professor** so all automated assertions pass.",
    "starterCode": "def calculate_bitcoin_value(n_bitcoins: float, price_usd: float) -> str:\n    # Format nilai: f'${total:,.4f}'\n    pass\n\ndef evaluate_math_answer(x: int, y: int, op: str, user_ans: int) -> bool:\n    # Evaluasi jawaban operasi penjumlahan atau pengurangan\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert calculate_bitcoin_value(1.0, 50000.0) == '$50,000.000",
        "assertionCode": "assert calculate_bitcoin_value(1.0, 50000.0) == '$50,000.0000'"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert calculate_bitcoin_value(2.5, 38765.1225) == '$96,912.",
        "assertionCode": "assert calculate_bitcoin_value(2.5, 38765.1225) == '$96,912.8063'"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert evaluate_math_answer(5, 7, '+', 12) is True",
        "assertionCode": "assert evaluate_math_answer(5, 7, '+', 12) is True"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert evaluate_math_answer(10, 4, '-', 6) is True",
        "assertionCode": "assert evaluate_math_answer(10, 4, '-', 6) is True"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert calculate_bitcoin_value(1.0, 50000.0) == '$50,000.0000'"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 15.2 Problem Set 4: Bitcoin Index & Little Professor."
  },
  {
    "id": "curr-cs50p-unit-tests",
    "moduleSlug": "cs50p-unit-tests",
    "track": "explore-python",
    "title": "[CS50P 05] Unit Tests & Pytest Assertions Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Konvensi penamaan apa yang diwajibkan oleh pytest agar sebuah fungsi otomatis dikenali sebagai fungsi pengujian?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Nama fungsi harus diawali dengan 'test_' (misal: test_calculate)"
      },
      {
        "id": "b",
        "labelMarkdown": "Fungsi harus diakhiri dengan '_check'"
      },
      {
        "id": "c",
        "labelMarkdown": "Fungsi harus diberi dekorator @test"
      },
      {
        "id": "d",
        "labelMarkdown": "Nama berkas harus berawalan huruf kapital"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "pytest secara otomatis mendeteksi berkas dengan pola test_*.py atau *_test.py serta fungsi yang diawali dengan kata test_."
    },
    "explanationMarkdown": "pytest secara otomatis mendeteksi berkas dengan pola test_*.py atau *_test.py serta fungsi yang diawali dengan kata test_."
  },
  {
    "id": "curr-cs50p-pset-5-tests",
    "moduleSlug": "cs50p-pset-5-tests",
    "track": "explore-python",
    "title": "[PSet 5] Assertion & Edge-Case Suite",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **16.2 Problem Set 5: Unit Testing Suite** so all automated assertions pass.",
    "starterCode": "def run_twttr_tests(shorten_func) -> bool:\n    # Uji shorten_func dengan assert untuk berbagai skenario (vokal kapital, kecil, angka, tanda baca)\n    # Kembalikan True jika seluruh pengujian lolos\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert run_twttr_tests(dummy_shorten) is True",
        "assertionCode": "assert run_twttr_tests(dummy_shorten) is True"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert run_twttr_tests(dummy_shorten) is True"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 16.2 Problem Set 5: Unit Testing Suite."
  },
  {
    "id": "curr-cs50p-file-io",
    "moduleSlug": "cs50p-file-io",
    "track": "explore-python",
    "title": "[CS50P 06] File I/O, CSV & Persistent State Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Mengapa penggunaan konstruksi 'with open(...) as file:' lebih disarankan daripada 'file = open(...)'?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Konteks with secara otomatis menutup berkas bahkan jika terjadi exception saat pemrosesan"
      },
      {
        "id": "b",
        "labelMarkdown": "Konteks with membaca file lebih cepat"
      },
      {
        "id": "c",
        "labelMarkdown": "Konteks with mengubah file menjadi database SQL otomatis"
      },
      {
        "id": "d",
        "labelMarkdown": "Konteks with mengenkripsi isi file secara otomatis"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "with menggunakan context manager yang menjamin fungsi file.close() dipanggil saat keluar dari blok kode, mencegah memory leak."
    },
    "explanationMarkdown": "with menggunakan context manager yang menjamin fungsi file.close() dipanggil saat keluar dari blok kode, mencegah memory leak."
  },
  {
    "id": "curr-cs50p-pset-6-lines",
    "moduleSlug": "cs50p-pset-6-lines",
    "track": "explore-python",
    "title": "[PSet 6] Lines of Code & Scourgify",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **17.2 Problem Set 6: Lines of Code & Scourgify** so all automated assertions pass.",
    "starterCode": "def count_code_lines(source_code: str) -> int:\n    # Hitung jumlah baris aktual kode (abaikan baris kosong dan komentar berawalan #)\n    pass\n\ndef split_full_name(raw_name: str) -> tuple[str, str]:\n    # 'Potter, Harry' -> ('Harry', 'Potter')\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert count_code_lines(code_sample) == 2",
        "assertionCode": "assert count_code_lines(code_sample) == 2"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert split_full_name('Potter, Harry') == ('Harry', 'Potter",
        "assertionCode": "assert split_full_name('Potter, Harry') == ('Harry', 'Potter')"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert split_full_name('Granger, Hermione ') == ('Hermione',",
        "assertionCode": "assert split_full_name('Granger, Hermione ') == ('Hermione', 'Granger')"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert count_code_lines(code_sample) == 2"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 17.2 Problem Set 6: Lines of Code & Scourgify."
  },
  {
    "id": "curr-cs50p-regex",
    "moduleSlug": "cs50p-regex",
    "track": "explore-python",
    "title": "[CS50P 07] Regular Expressions & Text Cleaning Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Pada pola regex r'^a.*b$', apa arti simbol ^ dan $?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "^ mencocokkan awal string, dan $ mencocokkan akhir string"
      },
      {
        "id": "b",
        "labelMarkdown": "^ mencocokkan karakter spasi, dan $ mencocokkan simbol mata uang"
      },
      {
        "id": "c",
        "labelMarkdown": "^ dan $ adalah karakter escape untuk tanda kurung"
      },
      {
        "id": "d",
        "labelMarkdown": "^ mengabaikan huruf besar, dan $ mengabaikan tanda baca"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "^ adalah anchor awal string dan $ adalah anchor akhir string, memastikan seluruh panjang string cocok dengan pola."
    },
    "explanationMarkdown": "^ adalah anchor awal string dan $ adalah anchor akhir string, memastikan seluruh panjang string cocok dengan pola."
  },
  {
    "id": "curr-cs50p-pset-7-numbers",
    "moduleSlug": "cs50p-pset-7-numbers",
    "track": "explore-python",
    "title": "[PSet 7] NUMB3RS IPv4 RegEx Validator",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **18.2 Problem Set 7: NUMB3RS (IPv4 Validator)** so all automated assertions pass.",
    "starterCode": "import re\n\ndef validate_ipv4(ip: str) -> bool:\n    # Validasi format IPv4: 4 blok angka 0-255 dipisahkan titik\n    pass\n\ndef extract_youtube_id(url: str) -> str | None:\n    # Ekstrak ID video YouTube dari URL standar atau tautan pendek youtu.be\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert validate_ipv4('127.0.0.1') is True",
        "assertionCode": "assert validate_ipv4('127.0.0.1') is True"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert validate_ipv4('255.255.255.255') is True",
        "assertionCode": "assert validate_ipv4('255.255.255.255') is True"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert validate_ipv4('512.1.1.1') is False",
        "assertionCode": "assert validate_ipv4('512.1.1.1') is False"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert validate_ipv4('1.2.3.1000') is False",
        "assertionCode": "assert validate_ipv4('1.2.3.1000') is False"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert validate_ipv4('127.0.0.1') is True"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 18.2 Problem Set 7: NUMB3RS (IPv4 Validator)."
  },
  {
    "id": "curr-cs50p-oop",
    "moduleSlug": "cs50p-oop",
    "track": "explore-python",
    "title": "[CS50P 08] Object-Oriented Python & Classes Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Apa peran dari method khusus __str__ di dalam sebuah class Python?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Mengembalikan representasi string yang mudah dibaca ketika objek dicetak atau dikonversi dengan str(obj)"
      },
      {
        "id": "b",
        "labelMarkdown": "Menginisialisasi nilai variabel pertama kali"
      },
      {
        "id": "c",
        "labelMarkdown": "Menghapus objek dari memori RAM komputer"
      },
      {
        "id": "d",
        "labelMarkdown": "Mengubah semua method dalam kelas menjadi method statis"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "__str__ dipanggil oleh fungsi bawaan print() dan str() untuk menyajikan representasi string yang manusiawi bagi pengguna."
    },
    "explanationMarkdown": "__str__ dipanggil oleh fungsi bawaan print() dan str() untuk menyajikan representasi string yang manusiawi bagi pengguna."
  },
  {
    "id": "curr-cs50p-pset-8-cookie-jar",
    "moduleSlug": "cs50p-pset-8-cookie-jar",
    "track": "explore-python",
    "title": "[PSet 8] Cookie Jar Class & Invariants",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **19.2 Problem Set 8: Cookie Jar (Toples Kue)** so all automated assertions pass.",
    "starterCode": "class Jar:\n    def __init__(self, capacity: int = 12):\n        if not isinstance(capacity, int) or capacity < 0:\n            raise ValueError('Capacity must be non-negative integer')\n        self._capacity = capacity\n        self._size = 0\n\n    def __str__(self) -> str:\n        return '🍪' * self._size\n\n    def deposit(self, n: int) -> None:\n        if self._size + n > self._capacity:\n            raise ValueError('Exceeds capacity')\n        self._size += n\n\n    def withdraw(self, n: int) -> None:\n        if n > self._size:\n            raise ValueError('Not enough cookies')\n        self._size -= n\n\n    @property\n    def capacity(self) -> int:\n        return self._capacity\n\n    @property\n    def size(self) -> int:\n        return self._size",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert jar.capacity == 10",
        "assertionCode": "assert jar.capacity == 10"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert jar.size == 0",
        "assertionCode": "assert jar.size == 0"
      },
      {
        "id": "tc-3",
        "description": "Verification case 3: assert jar.size == 3",
        "assertionCode": "assert jar.size == 3"
      },
      {
        "id": "tc-4",
        "description": "Verification case 4: assert str(jar) == '🍪🍪🍪'",
        "assertionCode": "assert str(jar) == '🍪🍪🍪'"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert jar.capacity == 10"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 19.2 Problem Set 8: Cookie Jar (Toples Kue)."
  },
  {
    "id": "curr-cs50p-idiomatic-etc",
    "moduleSlug": "cs50p-idiomatic-etc",
    "track": "explore-python",
    "title": "[CS50P 09] Idiomatic Python & Generators Concept Check",
    "kind": "mcq",
    "difficulty": "foundational",
    "promptMarkdown": "Apa keunggulan fungsi generator yang menggunakan kata kunci yield dibandingkan fungsi biasa yang mengembalikan list?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Generator menghitung dan menghasilkan elemen satu per satu saat dibutuhkan, sangat hemat memori untuk dataset masif"
      },
      {
        "id": "b",
        "labelMarkdown": "Generator secara otomatis mengonversi kode menjadi bahasa C"
      },
      {
        "id": "c",
        "labelMarkdown": "Generator tidak dapat dihentikan oleh program"
      },
      {
        "id": "d",
        "labelMarkdown": "Generator hanya bisa menghasilkan nilai boolean"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Konsep lazy evaluation pada generator menghemat RAM secara drastis karena seluruh elemen tidak perlu dimuat sekaligus ke memori."
    },
    "explanationMarkdown": "Konsep lazy evaluation pada generator menghemat RAM secara drastis karena seluruh elemen tidak perlu dimuat sekaligus ke memori."
  },
  {
    "id": "curr-cs50p-pset-9-generators",
    "moduleSlug": "cs50p-pset-9-generators",
    "track": "explore-python",
    "title": "[PSet 9] Comprehensions & Fibonacci Yield",
    "kind": "coding",
    "difficulty": "foundational",
    "promptMarkdown": "Complete the starter implementation for **20.2 Problem Set 9: Comprehensions & Fibonacci Generator** so all automated assertions pass.",
    "starterCode": "def square_evens(numbers: list[int]) -> list[int]:\n    # Kembalikan list kuadrat dari bilangan genap menggunakan list comprehension\n    pass\n\ndef fibonacci(n: int):\n    # Generator yang menghasilkan n bilangan pertama Fibonacci menggunakan yield\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert square_evens([1, 2, 3, 4, 5, 6]) == [4, 16, 36]",
        "assertionCode": "assert square_evens([1, 2, 3, 4, 5, 6]) == [4, 16, 36]"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert list(fib_gen) == [0, 1, 1, 2, 3]",
        "assertionCode": "assert list(fib_gen) == [0, 1, 1, 2, 3]"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert square_evens([1, 2, 3, 4, 5, 6]) == [4, 16, 36]"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 20.2 Problem Set 9: Comprehensions & Fibonacci Generator."
  },
  {
    "id": "curr-probability-bayes-theorem",
    "moduleSlug": "probability-bayes-theorem",
    "track": "optimize-code",
    "title": "Probability & Bayes Theorem Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Diberikan dua kejadian $A$ dan $B$. Berdasarkan Teorema Bayes, rumus probabilitas posterior $P(A|B)$ adalah:",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "$\\frac{P(B|A) \\cdot P(A)}{P(B)}$"
      },
      {
        "id": "b",
        "labelMarkdown": "$\\frac{P(A|B) \\cdot P(B)}{P(A)}$"
      },
      {
        "id": "c",
        "labelMarkdown": "$P(A) \\cdot P(B) - P(A \\cap B)$"
      },
      {
        "id": "d",
        "labelMarkdown": "$\\frac{P(A \\cap B)}{P(A)}$"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Teorema Bayes memformulasikan posterior $P(A|B)$ sebagai hasil perkalian antara likelihood $P(B|A)$ dan prior $P(A)$, dibagi dengan probabil"
    },
    "explanationMarkdown": "Teorema Bayes memformulasikan posterior $P(A|B)$ sebagai hasil perkalian antara likelihood $P(B|A)$ dan prior $P(A)$, dibagi dengan probabilitas bukti $P(B)$."
  },
  {
    "id": "curr-feature-scaling-pca",
    "moduleSlug": "feature-scaling-pca",
    "track": "optimize-code",
    "title": "Feature Scaling & PCA Reduction Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Pada Principal Component Analysis (PCA), arah sumbu komponen utama pertama (PC1) bersesuaian dengan:",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Eigenvector dari matriks kovarians data yang memiliki eigenvalue terbesar"
      },
      {
        "id": "b",
        "labelMarkdown": "Vektor yang memiliki nilai rata-rata nol"
      },
      {
        "id": "c",
        "labelMarkdown": "Kolom data yang memiliki jumlah missing value paling sedikit"
      },
      {
        "id": "d",
        "labelMarkdown": "Eigenvector yang memiliki nilai singular terkecil"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "PC1 ditentukan oleh eigenvector yang bersesuaian dengan eigenvalue terbesar dari matriks kovarians, karena arah tersebut menangkap varians d"
    },
    "explanationMarkdown": "PC1 ditentukan oleh eigenvector yang bersesuaian dengan eigenvalue terbesar dari matriks kovarians, karena arah tersebut menangkap varians data paling maksimal."
  },
  {
    "id": "curr-classification-metrics-precision",
    "moduleSlug": "classification-metrics-precision",
    "track": "optimize-code",
    "title": "Classification Metrics & F1-Score",
    "kind": "coding",
    "difficulty": "intermediate",
    "promptMarkdown": "Complete the starter implementation for **3.2 Evaluasi Metrik: Presisi, Recall, & F1-Score** so all automated assertions pass.",
    "starterCode": "def calculate_f1_score(tp: int, fp: int, fn: int) -> float:\n    # Hitung nilai F1-Score dari True Positive, False Positive, dan False Negative\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert round(calculate_f1_score(80, 20, 10), 4) == 0.8421",
        "assertionCode": "assert round(calculate_f1_score(80, 20, 10), 4) == 0.8421"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert calculate_f1_score(0, 10, 10) == 0.0",
        "assertionCode": "assert calculate_f1_score(0, 10, 10) == 0.0"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert round(calculate_f1_score(80, 20, 10), 4) == 0.8421"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 3.2 Evaluasi Metrik: Presisi, Recall, & F1-Score."
  },
  {
    "id": "curr-roc-auc-f1-evaluation",
    "moduleSlug": "roc-auc-f1-evaluation",
    "track": "optimize-code",
    "title": "ROC-AUC & Threshold Calibration",
    "kind": "coding",
    "difficulty": "intermediate",
    "promptMarkdown": "Complete the starter implementation for **7.2 Model Klasifikasi & Metrik Evaluasi (F1 & ROC-AUC)** so all automated assertions pass.",
    "starterCode": "def compute_accuracy_precision(tp: int, fp: int, fn: int, tn: int) -> tuple[float, float]:\n    # Kembalikan tuple (accuracy, precision)\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert round(acc, 4) == 0.85",
        "assertionCode": "assert round(acc, 4) == 0.85"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert round(prec, 4) == 0.8333",
        "assertionCode": "assert round(prec, 4) == 0.8333"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert round(acc, 4) == 0.85"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 7.2 Model Klasifikasi & Metrik Evaluasi (F1 & ROC-AUC)."
  },
  {
    "id": "curr-kmeans-silhouette-clustering",
    "moduleSlug": "kmeans-silhouette-clustering",
    "track": "harness-ai",
    "title": "K-Means Clustering & Silhouette Score Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Berapa rentang nilai koefisien Silhouette $s(i)$ dalam evaluasi clustering, dan apa arti nilai yang mendekati $+1$?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Rentang $[-1, 1]$; nilai $+1$ menandakan titik data sangat padat di klasternya dan terpisah jauh dari klaster lain"
      },
      {
        "id": "b",
        "labelMarkdown": "Rentang $[0, 100]$; nilai $100$ menandakan jumlah klaster telah optimal"
      },
      {
        "id": "c",
        "labelMarkdown": "Rentang $[0, 1]$; nilai $1$ menandakan centroid berada tepat di titik tengah koordinat"
      },
      {
        "id": "d",
        "labelMarkdown": "Rentang $[-\\infty, +\\infty]$; nilai positif menandakan clustering tanpa supervised label"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Koefisien Silhouette bernilai antara $-1$ hingga $+1$. Nilai $+1$ menunjukkan objek terkelompok dengan sangat baik di dalam kelompoknya dan "
    },
    "explanationMarkdown": "Koefisien Silhouette bernilai antara $-1$ hingga $+1$. Nilai $+1$ menunjukkan objek terkelompok dengan sangat baik di dalam kelompoknya dan terpisah tegas dari kelompok lain."
  },
  {
    "id": "curr-perceptron-non-linear-activations",
    "moduleSlug": "perceptron-non-linear-activations",
    "track": "harness-ai",
    "title": "Perceptron & Non-Linear Activations Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Mengapa fungsi aktivasi ReLU ($\\max(0, z)$) jauh lebih disukai dibandingkan Sigmoid untuk lapisan tersembunyi pada deep neural network?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "ReLU tidak mengalami saturasi gradien pada domain positif ($z > 0$), sehingga mencegah masalah vanishing gradient"
      },
      {
        "id": "b",
        "labelMarkdown": "ReLU selalu menghasilkan angka probabilitas antara 0 dan 1"
      },
      {
        "id": "c",
        "labelMarkdown": "ReLU membuat jaringan saraf tiruan bekerja linier murni"
      },
      {
        "id": "d",
        "labelMarkdown": "ReLU memiliki turunan matematis yang selalu bernilai 0 di segala domain"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Pada domain positif ($z > 0$), turunan parsial ReLU konstan bernilai $1$, sehingga sinyal gradien dapat mengalir mundur melalui ratusan laye"
    },
    "explanationMarkdown": "Pada domain positif ($z > 0$), turunan parsial ReLU konstan bernilai $1$, sehingga sinyal gradien dapat mengalir mundur melalui ratusan layer tanpa lenyap (no vanishing gradient)."
  },
  {
    "id": "curr-pytorch-autograd-gpu",
    "moduleSlug": "pytorch-autograd-gpu",
    "track": "harness-ai",
    "title": "PyTorch Autograd & Tensor Training",
    "kind": "coding",
    "difficulty": "intermediate",
    "promptMarkdown": "Complete the starter implementation for **4.2 Implementasi Jaringan Saraf PyTorch & Akselerasi GPU** so all automated assertions pass.",
    "starterCode": "def compute_mse_loss(y_pred: list[float], y_true: list[float]) -> float:\n    # Hitung Mean Squared Error (MSE)\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert round(loss, 4) == 0.375",
        "assertionCode": "assert round(loss, 4) == 0.375"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert round(loss, 4) == 0.375"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 4.2 Implementasi Jaringan Saraf PyTorch & Akselerasi GPU."
  },
  {
    "id": "curr-pytorch-cuda-training-loops",
    "moduleSlug": "pytorch-cuda-training-loops",
    "track": "harness-ai",
    "title": "Practical Deep Learning & CUDA",
    "kind": "coding",
    "difficulty": "intermediate",
    "promptMarkdown": "Complete the starter implementation for **8.3 Implementasi Deep Learning Praktis dengan PyTorch & CUDA** so all automated assertions pass.",
    "starterCode": "def calculate_linear_layer_output(batch_size: int, in_features: int, out_features: int) -> tuple[int, int]:\n    # Kembalikan dimensi bentuk (shape) tensor output dari lapisan nn.Linear(in_features, out_features)\n    pass",
    "testCases": [
      {
        "id": "tc-1",
        "description": "Verification case 1: assert calculate_linear_layer_output(32, 128, 10) == (32, 10",
        "assertionCode": "assert calculate_linear_layer_output(32, 128, 10) == (32, 10)"
      },
      {
        "id": "tc-2",
        "description": "Verification case 2: assert calculate_linear_layer_output(64, 512, 64) == (64, 64",
        "assertionCode": "assert calculate_linear_layer_output(64, 512, 64) == (64, 64)"
      }
    ],
    "hints": {
      "tier1Concept": "Review the lesson reading pane and handle base cases / invalid bounds carefully.",
      "tier2Pseudocode": "Inspect the function signature and type hints before writing the core return expression.",
      "tier3CodeDiff": "+ Verification target: assert calculate_linear_layer_output(32, 128, 10) == (32, 10)"
    },
    "explanationMarkdown": "All unit assertions verify correctness against expected Python outputs for 8.3 Implementasi Deep Learning Praktis dengan PyTorch & CUDA."
  },
  {
    "id": "curr-digital-image-conv2d",
    "moduleSlug": "digital-image-conv2d",
    "track": "harness-ai",
    "title": "Digital Images & 2D Convolution Kernels Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Jika filter Sobel horizontal $K_{\\text{Sobel}_x}$ diterapkan pada citra digital, fitur visual apa yang paling ditonjolkan pada output feature map?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Garis tepi vertikal yang mengalami perubahan kontras kecerahan tajam dari kiri ke kanan"
      },
      {
        "id": "b",
        "labelMarkdown": "Seluruh warna piksel biru menjadi hitam"
      },
      {
        "id": "c",
        "labelMarkdown": "Citra mengalami rotasi sudut 90 derajat"
      },
      {
        "id": "d",
        "labelMarkdown": "Derau noise frekuensi tinggi meningkat secara merata"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Filter Sobel-X menghitung aproksimasi turunan gradien parsial secara horizontal ($\\partial I / \\partial x$), sehingga sangat responsif menon"
    },
    "explanationMarkdown": "Filter Sobel-X menghitung aproksimasi turunan gradien parsial secara horizontal ($\\partial I / \\partial x$), sehingga sangat responsif menonjolkan garis tepi vertikal."
  },
  {
    "id": "curr-cnn-resnet-architectures",
    "moduleSlug": "cnn-resnet-architectures",
    "track": "harness-ai",
    "title": "Deep CNNs & Residual Networks (ResNet) Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Apa fungsi utama inovasi Residual Connection (skip/shortcut connection $\\mathcal{F}(\\mathbf{x}) + \\mathbf{x}$) pada arsitektur ResNet?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Mengalirkan gradien secara langsung tanpa terhalang ke lapisan awal, memungkinkan pelatihan jaringan yang sangat dalam tanpa degradasi"
      },
      {
        "id": "b",
        "labelMarkdown": "Menghapus kebutuhan lapisan konvolusi di seluruh jaringan"
      },
      {
        "id": "c",
        "labelMarkdown": "Mengubah resolusi gambar menjadi 1x1 secara otomatis"
      },
      {
        "id": "d",
        "labelMarkdown": "Mengganti fungsi aktivasi ReLU dengan fungsi linier murni"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Skip connection menyediakan jalur pintas langsung bagi gradien selama backpropagation, mengatasi degradasi performa dan vanishing gradient p"
    },
    "explanationMarkdown": "Skip connection menyediakan jalur pintas langsung bagi gradien selama backpropagation, mengatasi degradasi performa dan vanishing gradient pada kedalaman hingga ratusan layer."
  },
  {
    "id": "curr-text-tfidf-word-embeddings",
    "moduleSlug": "text-tfidf-word-embeddings",
    "track": "harness-ai",
    "title": "Text Embeddings, TF-IDF & Word2Vec Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Mengapa representasi padat (Dense Word Embedding) lebih unggul daripada representasi One-Hot Encoding tradisional dalam pemrosesan teks?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Dense embedding menangkap kemiripan makna semantik antarkata dalam ruang vektor berdimensi rendah dan tetap"
      },
      {
        "id": "b",
        "labelMarkdown": "One-hot encoding membutuhkan ruang disk yang lebih kecil daripada word2vec"
      },
      {
        "id": "c",
        "labelMarkdown": "One-hot encoding hanya dapat digunakan untuk bahasa Inggris"
      },
      {
        "id": "d",
        "labelMarkdown": "Dense embedding menghapus kebutuhan komputasi matriks"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Dense embedding memetakan kata ke ruang kontinu (misal 300 dimensi) di mana kata-kata dengan konteks semantik serupa memiliki jarak sudut ke"
    },
    "explanationMarkdown": "Dense embedding memetakan kata ke ruang kontinu (misal 300 dimensi) di mana kata-kata dengan konteks semantik serupa memiliki jarak sudut kecil (cosine similarity tinggi), mengatasi masalah sparsity dan ketiadaan makna pada one-hot encoding."
  },
  {
    "id": "curr-rnn-lstm-sequences",
    "moduleSlug": "rnn-lstm-sequences",
    "track": "harness-ai",
    "title": "Recurrent Networks & LSTM Gates Concept Check",
    "kind": "mcq",
    "difficulty": "intermediate",
    "promptMarkdown": "Pada sel LSTM, apa fungsi utama dari gerbang lupa (Forget Gate $f_t$)?",
    "options": [
      {
        "id": "a",
        "labelMarkdown": "Menentukan proporsi informasi dari status sel sebelumnya ($C_{t-1}$) yang harus dipertahankan atau dibuang"
      },
      {
        "id": "b",
        "labelMarkdown": "Menghentikan proses backpropagation seketika"
      },
      {
        "id": "c",
        "labelMarkdown": "Mengubah teks menjadi format token biner"
      },
      {
        "id": "d",
        "labelMarkdown": "Menghitung skor evaluasi akurasi sentimen"
      }
    ],
    "correctOptionId": "a",
    "hints": {
      "tier1Concept": "Recall the mathematical definition or Python execution model explained in the reading pane.",
      "tier2Pseudocode": "Compare edge behavior of each option against the core formula.",
      "tier3CodeDiff": "Forget gate menerapkan fungsi sigmoid pada $[h_{t-1}, x_t]$ untuk menghasilkan nilai antara 0 (lupakan seluruhnya) dan 1 (pertahankan seluru"
    },
    "explanationMarkdown": "Forget gate menerapkan fungsi sigmoid pada $[h_{t-1}, x_t]$ untuk menghasilkan nilai antara 0 (lupakan seluruhnya) dan 1 (pertahankan seluruhnya) terhadap memori sel sebelumnya."
  },
];

export const PROBLEM_BY_ID: Record<string, EpochProblem> = Object.fromEntries(
  PROBLEM_BANK.map((p) => [p.id, p])
);
