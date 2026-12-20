import React from "react";
import { notFound } from "next/navigation";
import {
  getAllMsDsfbLessonSlugs,
  getMsDsfbLessonBySlug,
  getMsDsfbLessonMarkdown,
} from "@/data/ms-dsfb";
import { MsDsfbLessonReader } from "@/components/ms-dsfb/MsDsfbLessonReader";

export function generateStaticParams() {
  return getAllMsDsfbLessonSlugs();
}

export default function MsDsfbLessonPage({ params }: { params: { slug: string } }) {
  const lesson = getMsDsfbLessonBySlug(params.slug);
  if (!lesson) {
    notFound();
  }
  const markdown = getMsDsfbLessonMarkdown(lesson.id);
  return <MsDsfbLessonReader lesson={lesson} markdown={markdown} />;
}
