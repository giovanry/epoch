"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { GLOSSARY_TERMS } from "@/data/glossary";
import { useEpochStore } from "@/store/useEpochStore";

interface EditorialReaderProps {
  markdown: string;
}

const TERM_MATCH_LIST = GLOSSARY_TERMS.flatMap((t) => [
  { label: t.term, id: t.id },
  ...(t.aliases || []).map((a) => ({ label: a, id: t.id })),
]).sort((a, b) => b.label.length - a.label.length);

const ESCAPED_PATTERN = TERM_MATCH_LIST.map((t) =>
  t.label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
).join("|");
const GLOSSARY_REGEX = ESCAPED_PATTERN
  ? new RegExp(`\\b(${ESCAPED_PATTERN})\\b`, "gi")
  : null;

function linkGlossaryText(
  text: string,
  openGlossary: (termId: string) => void
): React.ReactNode {
  if (!GLOSSARY_REGEX || !text.trim()) return text;
  const parts = text.split(GLOSSARY_REGEX);
  if (parts.length <= 1) return text;

  const seenInParagraph = new Set<string>();
  return parts.map((part, idx) => {
    const match = TERM_MATCH_LIST.find(
      (t) => t.label.toLowerCase() === part.toLowerCase()
    );
    if (match && !seenInParagraph.has(match.id)) {
      seenInParagraph.add(match.id);
      return (
        <button
          key={`${match.id}-${idx}`}
          type="button"
          onClick={() => openGlossary(match.id)}
          className="epoch-link mx-0.5 inline font-inherit"
        >
          {part}
        </button>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function transformChildren(
  children: React.ReactNode,
  openGlossary: (termId: string) => void
): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === "string") {
      return linkGlossaryText(child, openGlossary);
    }
    return child;
  });
}

export const EditorialReader: React.FC<EditorialReaderProps> = ({ markdown }) => {
  const openGlossary = useEpochStore((s) => s.openGlossary);

  return (
    <article className="epoch-prose max-w-[72ch]">
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => <p>{transformChildren(children, openGlossary)}</p>,
          li: ({ children }) => <li>{transformChildren(children, openGlossary)}</li>,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
};
