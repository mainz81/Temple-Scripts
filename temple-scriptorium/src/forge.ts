import { v4 as uuid } from "uuid";
import type { Book, Chapter, Part } from "./types";

export function nowIso() {
  return new Date().toISOString();
}

export function createBook(params: {
  title: string;
  subtitle?: string;
  author?: string;
  tone?: string;
  rules?: string;
  chaptersCount?: number;
  partsPerChapter?: number;
}): Book {
  const id = uuid();
  const createdAt = nowIso();
  const chaptersCount = params.chaptersCount ?? 10;
  const partsPerChapter = params.partsPerChapter ?? 10;

  const chapters: Chapter[] = Array.from({ length: chaptersCount }, (_, i) => ({
    id: uuid(),
    bookId: id,
    index: i + 1,
    title: `Chapter ${i + 1}`,
    summary: "",
    beats: []
  }));

  const parts: Part[] = chapters.flatMap(ch =>
    Array.from({ length: partsPerChapter }, (_, j) => ({
      id: uuid(),
      chapterId: ch.id,
      index: j + 1,
      title: `${ch.index}.${j + 1}`,
      summary: "",
      beats: [],
      status: "not_started",
      drafts: []
    }))
  );

  return {
    id,
    title: params.title.trim(),
    subtitle: (params.subtitle ?? "").trim(),
    author: (params.author ?? "Sir Michael Mainland").trim(),
    tone: (params.tone ?? "Mythic, clear, warm, precise").trim(),
    rules: (params.rules ?? "").trim(),
    chapters,
    parts,
    createdAt,
    updatedAt: createdAt
  };
}

export function bookToMarkdown(book: Book, opts: { includePlaceholders: boolean }) {
  const lines: string[] = [];
  lines.push(`# ${book.title}`);
  if (book.subtitle) lines.push(`## ${book.subtitle}`);
  lines.push("");
  lines.push(`**Author:** ${book.author}`);
  if (book.tone) lines.push(`**Tone:** ${book.tone}`);
  if (book.rules) lines.push(`**Rules:** ${book.rules}`);
  lines.push("");
  lines.push(`## Table of Contents`);
  lines.push("");

  for (const ch of book.chapters.sort((a,b)=>a.index-b.index)) {
    lines.push(`- Chapter ${ch.index}: ${ch.title}`);
    const parts = book.parts.filter(p => p.chapterId === ch.id).sort((a,b)=>a.index-b.index);
    for (const p of parts) {
      const hasDraft = p.drafts.length > 0;
      if (hasDraft || opts.includePlaceholders) lines.push(`  - ${ch.index}.${p.index}: ${p.title}`);
    }
  }
  lines.push("");

  for (const ch of book.chapters.sort((a,b)=>a.index-b.index)) {
    lines.push(`## Chapter ${ch.index}: ${ch.title}`);
    if (ch.summary) lines.push(`*${ch.summary}*`);
    if (ch.beats.length) {
      lines.push("");
      lines.push(ch.beats.map(b => `- ${b}`).join("\n"));
    }
    lines.push("");

    const parts = book.parts.filter(p => p.chapterId === ch.id).sort((a,b)=>a.index-b.index);
    for (const p of parts) {
      const hasDraft = p.drafts.length > 0;
      if (!hasDraft && !opts.includePlaceholders) continue;

      lines.push(`### ${ch.index}.${p.index}: ${p.title}`);
      if (p.summary) lines.push(`*${p.summary}*`);
      lines.push("");

      if (hasDraft) lines.push(p.drafts[p.drafts.length - 1].content.trim());
      else lines.push(`_(Placeholder — not written yet)_`);

      lines.push("");
    }
  }

  return lines.join("\n");
}

export function buildWritePrompt(book: Book, chapterIndex: number, partIndex: number) {
  const ch = book.chapters.find(c => c.index === chapterIndex);
  if (!ch) return "";
  const parts = book.parts.filter(p => p.chapterId === ch.id);
  const p = parts.find(x => x.index === partIndex);
  if (!p) return "";

  const beats = p.beats.length ? `\nKey beats:\n- ${p.beats.join("\n- ")}` : "";
  const rules = book.rules ? `\nRules/constraints:\n${book.rules}` : "";
  const tone = book.tone ? `\nTone:\n${book.tone}` : "";

  return [
    `Write Book: ${book.title}`,
    `Section: Chapter ${chapterIndex} Part ${chapterIndex}.${partIndex} — ${p.title}`,
    "",
    `Use the outline summary and beats below. Aim for 1200–1800 words. End with a hook that pulls into Part ${chapterIndex}.${partIndex + 1} (if it exists).`,
    "",
    `Chapter summary:`,
    ch.summary || "(none)",
    "",
    `Part summary:`,
    p.summary || "(none)",
    beats,
    tone,
    rules
  ].join("\n");
}
