import React, { useMemo, useState } from "react";
import { useActiveBook } from "./useActiveBook";
import type { Chapter, Part } from "../types";

function splitLines(text: string) {
  return text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
}

export default function Outline() {
  const { book, save } = useActiveBook();
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const chapters = useMemo(
    () => book ? [...book.chapters].sort((a,b)=>a.index-b.index) : [],
    [book]
  );

  const selectedChapter = useMemo(
    () => chapters.find(c => c.id === (selectedChapterId ?? chapters[0]?.id)),
    [chapters, selectedChapterId]
  );

  const parts = useMemo(() => {
    if (!book || !selectedChapter) return [];
    return book.parts.filter(p => p.chapterId === selectedChapter.id).sort((a,b)=>a.index-b.index);
  }, [book, selectedChapter]);

  const selectedPart = useMemo(
    () => parts.find(p => p.id === (selectedPartId ?? parts[0]?.id)),
    [parts, selectedPartId]
  );

  const selected = selectedPart ?? selectedChapter ?? null;

  const updateChapter = async (patch: Partial<Chapter>) => {
    if (!book || !selectedChapter) return;
    const next = { ...book, chapters: book.chapters.map(c => c.id === selectedChapter.id ? { ...c, ...patch } : c) };
    await save(next);
  };

  const updatePart = async (patch: Partial<Part>) => {
    if (!book || !selectedPart) return;
    const next = { ...book, parts: book.parts.map(p => p.id === selectedPart.id ? { ...p, ...patch } : p) };
    await save(next);
  };

  if (!book) return <div className="card">No active book. Go to Dashboard and set one active.</div>;

  return (
    <div className="grid md:grid-cols-12 gap-4">
      <div className="md:col-span-3 card">
        <div className="h2 mb-2">Chapters</div>
        <div className="grid gap-1">
          {chapters.map(ch => (
            <button
              key={ch.id}
              className={"text-left px-3 py-2 rounded border " + ((selectedChapter?.id===ch.id)
                ? "bg-indigo-700/30 border-indigo-600"
                : "bg-zinc-950 border-zinc-800 hover:bg-zinc-900")}
              onClick={() => { setSelectedChapterId(ch.id); setSelectedPartId(null); }}
            >
              <div className="font-semibold">Chapter {ch.index}</div>
              <div className="small truncate">{ch.title}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-4 card">
        <div className="h2 mb-2">Parts</div>
        <div className="small mb-2">Chapter {selectedChapter?.index}: {selectedChapter?.title}</div>

        <div className="grid gap-1 max-h-[70vh] overflow-auto pr-1">
          {parts.map(p => (
            <button
              key={p.id}
              className={"text-left px-3 py-2 rounded border " + ((selectedPart?.id===p.id)
                ? "bg-indigo-700/30 border-indigo-600"
                : "bg-zinc-950 border-zinc-800 hover:bg-zinc-900")}
              onClick={() => setSelectedPartId(p.id)}
            >
              <div className="flex items-center justify-between">
                <div className="font-semibold">{selectedChapter?.index}.{p.index}</div>
                <span className="badge">{p.status.replace("_"," ")}</span>
              </div>
              <div className="small truncate">{p.title}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="md:col-span-5 card">
        <div className="h2 mb-1">Editor</div>
        <div className="small mb-4">Edit the selected Chapter or Part (titles, summaries, beats, status).</div>

        {!selected && <div className="small">Select a chapter or part.</div>}

        {selected && (
          <>
            <label className="grid gap-1 mb-3">
              <span className="small">Title</span>
              <input
                className="input"
                value={(selected as any).title}
                onChange={e => ("chapterId" in (selected as any)
                  ? updatePart({ title: e.target.value })
                  : updateChapter({ title: e.target.value }))}
              />
            </label>

            <label className="grid gap-1 mb-3">
              <span className="small">Summary</span>
              <textarea
                className="textarea"
                value={(selected as any).summary}
                onChange={e => ("chapterId" in (selected as any)
                  ? updatePart({ summary: e.target.value })
                  : updateChapter({ summary: e.target.value }))}
              />
            </label>

            <label className="grid gap-1 mb-3">
              <span className="small">Beats (one per line)</span>
              <textarea
                className="textarea"
                value={((selected as any).beats ?? []).join("\n")}
                onChange={e => {
                  const beats = splitLines(e.target.value);
                  if ("chapterId" in (selected as any)) updatePart({ beats });
                  else updateChapter({ beats });
                }}
              />
            </label>

            {"chapterId" in (selected as any) && (
              <label className="grid gap-1">
                <span className="small">Status</span>
                <select
                  className="input"
                  value={(selected as any).status}
                  onChange={e => updatePart({ status: e.target.value as any })}
                >
                  <option value="not_started">not started</option>
                  <option value="drafted">drafted</option>
                  <option value="revised">revised</option>
                  <option value="final">final</option>
                </select>
              </label>
            )}

            <div className="mt-4 small">
              Tip: Keep summaries tight and beats concrete. The writing prompts will pull directly from what you put here.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
