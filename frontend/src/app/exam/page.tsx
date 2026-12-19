"use client";

import React from "react";
import { TimedExamShell } from "@/components/problems/TimedExamShell";

export default function ExamPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <TimedExamShell />
    </div>
  );
}
