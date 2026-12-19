import type { GroqModelId } from "@/store/useEpochStore";
import { GLOSSARY_TERMS } from "@/data/glossary";

export interface SocraticContextPayload {
  moduleTitle?: string;
  moduleSlug?: string;
  activeCode?: string;
  activeTraceback?: string;
  screenKind?: "reader" | "lab" | "problem";
}

export interface SocraticMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  providerLabel?: string;
}

const SYSTEM_PROMPT = `You are Epoch's Socratic AI Tutor for Python, Numerical Optimization, Machine Learning, and OSN AI / IOAI preparation.
Rules:
1. Guide the learner with concise questions and conceptual nudges rather than giving complete copy-paste solutions immediately.
2. Explain shape mismatches, gradients, and math step by step using clear plain prose and LaTeX ($...$) when helpful.
3. Never use emojis, promotional adjectives, or em dashes.`;

function buildLocalFallbackReply(
  userPrompt: string,
  context: SocraticContextPayload,
  locale: "en" | "id"
): string {
  const lower = userPrompt.toLowerCase();
  const matchedTerms = GLOSSARY_TERMS.filter(
    (t) =>
      lower.includes(t.term.toLowerCase()) ||
      (context.moduleTitle && context.moduleTitle.toLowerCase().includes(t.term.toLowerCase()))
  ).slice(0, 2);

  if (context.activeTraceback) {
    return locale === "id"
      ? `Periksa baris yang disebut pada traceback:\n${context.activeTraceback.split("\n")[0]}\n\nLangkah cek cepat:\n1. Cetak shape tiap array dengan \`print(arr.shape)\` sebelum operasi.\n2. Pastikan dimensi dalam perkalian matriks $(m, k) \\cdot (k, n)$ cocok.\n3. Buka Settings (/settings) untuk menambahkan kunci GroqCloud API jika ingin analisis model langsung.`
      : `Inspect the failing operation in your traceback:\n${context.activeTraceback.split("\n")[0]}\n\nThree questions to narrow it down:\n1. What are the exact shapes of the arrays right before that line (\`print(x.shape)\`)?\n2. If a broadcasting or dot product failed, do the trailing/inner dimensions align?\n3. You can add a GroqCloud API key in Settings (/settings) for live model guidance.`;
  }

  if (matchedTerms.length > 0) {
    const summary = matchedTerms
      .map((t) => `${t.term}: ${t.definition}`)
      .join("\n\n");
    return locale === "id"
      ? `Konteks glosarium lokal untuk ${context.moduleTitle || "modul ini"}:\n\n${summary}\n\nPertanyaan penuntun: variabel atau dimensi mana pada masalah Anda yang memetakan langsung ke konsep ini?`
      : `Local glossary context for ${context.moduleTitle || "this topic"}:\n\n${summary}\n\nGuiding question: which quantity or tensor in your current step maps directly to this definition?`;
  }

  if (lower.includes("hint") || lower.includes("petunjuk")) {
    return locale === "id"
      ? "Mulailah dengan memecah masalah menjadi tiga bagian: (1) periksa tipe dan dimensi input, (2) tuliskan rumus atau relasi matematis untuk satu elemen dulu, lalu (3) vektorisasi operasi tersebut. Anda juga dapat membuka Tingkat 1 pada Hint Ladder."
      : "Break the task into three parts: (1) verify the input shapes and dtypes, (2) write out the equation for a single scalar example first, then (3) express it across the full vector or batch. You can also reveal Tier 1 in the Hint Ladder.";
  }

  return locale === "id"
    ? `Mode cadangan lokal aktif untuk ${context.moduleTitle || "Epoch Lab"}. Coba cek terlebih dahulu dimensi data masukan dan fungsi tujuan yang ingin diminimalkan. Untuk bimbingan langsung dari Llama 3 via GroqCloud atau Gemini lokal, periksa konfigurasi di /settings.`
    : `Local fallback mode is active for ${context.moduleTitle || "Epoch Lab"}. First verify what quantity you are computing and trace the shape of one sample through your equations. Add a GroqCloud API key in /settings for live model guidance.`;
}

export async function askSocraticTutor(params: {
  prompt: string;
  history: SocraticMessage[];
  context: SocraticContextPayload;
  groqApiKey: string;
  groqModel: GroqModelId;
  locale: "en" | "id";
}): Promise<{ reply: string; providerLabel: string }> {
  const { prompt, history, context, groqApiKey, groqModel, locale } = params;

  const contextSummary = [
    context.moduleTitle ? `Module: ${context.moduleTitle}` : "",
    context.activeCode ? `Active Python Code:\n${context.activeCode.slice(0, 1400)}` : "",
    context.activeTraceback ? `Traceback:\n${context.activeTraceback.slice(0, 800)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  if (groqApiKey.trim() && groqModel !== "local-fallback") {
    try {
      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...(contextSummary ? [{ role: "system", content: contextSummary }] : []),
        ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: prompt },
      ];

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: groqModel,
          messages,
          temperature: 0.4,
          max_tokens: 550,
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return { reply: text, providerLabel: `GroqCloud (${groqModel})` };
        }
      }
    } catch {
      // Continue cleanly to local backend or deterministic fallback.
    }
  }

  try {
    const res = await fetch("/api/v1/ai/socratic-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        mode: context.screenKind === "lab" ? "SOCRATIC_DEBUGGER" : "MATH_TO_CODE",
        lesson_id: context.moduleSlug,
        lesson_title: context.moduleTitle,
        active_code: context.activeCode,
        error_traceback: context.activeTraceback,
        history: history.slice(-6).map((m) => ({ role: m.role === "assistant" ? "gemini" : "user", text: m.content })),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.reply && !String(data.reply).includes("offline")) {
        return { reply: String(data.reply), providerLabel: data.provider || "Local AI Service" };
      }
    }
  } catch {
    // Fall back to deterministic local Socratic guide.
  }

  return {
    reply: buildLocalFallbackReply(prompt, context, locale),
    providerLabel: "Local Fallback",
  };
}

export async function testGroqConnection(
  apiKey: string,
  model: GroqModelId
): Promise<{ ok: boolean; message: string }> {
  if (model === "local-fallback") {
    return { ok: true, message: "Local fallback mode active. No external API call required." };
  }
  if (!apiKey.trim()) {
    return { ok: false, message: "Enter a GroqCloud API key to test live connectivity." };
  }
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Reply with OK only." }],
        max_tokens: 8,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      return { ok: true, message: `Connected to GroqCloud (${model}).` };
    }
    const errText = await res.text().catch(() => "");
    return { ok: false, message: `GroqCloud returned HTTP ${res.status}: ${errText.slice(0, 120)}` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Network error reaching GroqCloud.",
    };
  }
}
