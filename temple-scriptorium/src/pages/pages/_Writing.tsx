import React, { useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { useActiveBook } from "./useActiveBook";
import { buildWritePrompt } from "../forge";
import type { Draft } from "../types";

function copy(text: string) {
  navigator.clipboard.writeText(text);
}

export default function Writing() {
  const { book, save } = useActiveBook();
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const chaptersById = useMemo(
    () => book ? new Map(book.chapters.map(c => [c.id, c.index])) : new Map<string, number>(),
    [book]
  );

  const partsSorted = useMemo(() => {
    if (!book) return [];
    const chaptersIndexById = new Map(book.chapters.map(c => [c.id, c.index]));
    return [...book.parts].sort((a,b) => {
      const ca = chaptersIndexById.get(a.chapterId) ?? 0;
      const cb = chaptersIndexById.get(b.chapterId) ?? 0;
      if (ca !== cb) return ca - cb;
      return a.index - b.index;
    });
  }, [book]);

  const selected = useMemo(() => {
    if (!book) return null;
    return book.parts.find(p => p.id === (selectedPartId ?? partsSorted[0]?.id)) ?? null;
  }, [book, selectedPartId, partsSorted]);

  const queue = useMemo(() => {
    if (!book) return [];
    const chaptersIndexById = new Map(book.chapters.map(c => [c.id, c.index]));
    return [...book.parts]
      .filter(p => p.status !== "final")
      .sort((a,b) => {
        const ca = chaptersIndexById.get(a.chapterId) ?? 0;
        const cb = chaptersIndexById.get(b.chapterId) ?? 0;
        if (ca !== cb) return ca - cb;
        return a.index - b.index;
      })
      .slice(0, 3);
  }, [book]);

  const updateDraftText = async (text: string) => {
    if (!book || !selected) return;
    const last = selected.drafts[selected.drafts.length - 1];

    const draft: Draft = last
      ? { ...last, content: text }
      : { id: uuid(), version: 1, content: text, createdAt: new Date().toISOString() };

    const nextParts = book.parts.map(p =>
      p.id === selected.id
        ? {
            ...p,
            drafts: last ? [...p.drafts.slice(0, -1), draft] : [...p.drafts, draft],
            status: p.status === "not_started" ? "drafted" : p.status
          }
        : p
    );

    await save({ ...book, parts: nextParts });
  };

  const newVersion = async () => {
    if (!book || !selected) return;
    const last = selected.drafts[selected.drafts.length - 1];
    const nextV = (last?.version ?? 0) + 1;

    const draft: Draft = {
      id: uuid(),
      version: nextV,
      content: last?.content ?? "",
      createdAt: new Date().toISOString()
    };

    const nextParts = book.parts.map(p => p.id === selected.id ? { ...p, drafts: [...p.drafts, draft] } : p);
    await save({ ...book, parts: nextParts });
  };

  if (!book) return <div className="card">No active book. Go to Dashboard and set one active.</div>;

  const chIndex = selected ? (chaptersById.get(selected.chapterId) ?? 0) : 0;
  const prompt = selected ? buildWritePrompt(book, chIndex, selected.index) : "";

  return (
    <div className="grid md:grid-cols-12 gap-4">
      <div className="md:col-span-4 card">
        <div className="h2 mb-1">Writing Queue</div>
        <div className="small mb-3">Next 3 parts to write. One click copies the prompt.</div>

        <div className="grid gap-2 mb-4">
          {queue.map(p => {
            const c = chaptersById.get(p.chapterId) ?? 0;
            return (
              <div key={p.id} className="p-3 rounded border border-zinc-800 bg-zinc-950 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{c}.{p.index} — {p.title}</div>
                  <div className="small">{p.status.replace("_"," ")}</div>
                </div>
                <button className="btn-primary" onClick={()=>copy(buildWritePrompt(book, c, p.index))}>Copy Prompt</button>
              </div>
            );
          })}
          {queue.length === 0 && <div className="small">Everything is final. Wild. 😈</div>}
        </div>

        <div className="h2 mb-2">Parts</div>
        <div className="grid gap-1 max-h-[52vh] overflow-auto pr-1">
          {partsSorted.map(p => {
            const c = chaptersById.get(p.chapterId) ?? 0;
            const active = selected?.id === p.id;
            return (
              <button
                key={p.id}
                className={"text-left px-3 py-2 rounded border " + (active ? "bg-indigo-700/30 border-indigo-600" : "bg-zinc-950 border-zinc-800 hover:bg-zinc-900")}
                onClick={() => setSelectedPartId(p.id)}
              >
                <div className="flex justify-between items-center">
                  <div className="font-semibold">{c}.{p.index}</div>
                  <span className="badge">{p.status.replace("_"," ")}</span>
                </div>
                <div className="small truncate">{p.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="md:col-span-8 card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="h2">Writing Room</div>
            <div className="small">Select a part, paste Sophia’s draft, iterate with versions.</div>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={newVersion}>New Version</button>
            <button className="btn-primary" onClick={()=>copy(prompt)}>Copy Prompt</button>
          </div>
        </div>

        {!selected && <div className="small mt-4">Select a part to begin.</div>}

        {selected && (
          <>
            <div className="mt-4 p-3 rounded border border-zinc-800 bg-zinc-950">
              <div className="font-semibold">Chapter {chIndex} • Part {chIndex}.{selected.index} — {selected.title}</div>
              <div className="small">Draft versions: {selected.drafts.length || 0} • Autosave updates the latest version</div>
            </div>

            <div className="mt-3 grid gap-2">
              <label className="grid gap-1">
                <span className="small">Latest Draft Text</span>
                <textarea
                  className="textarea min-h-[340px]"
                  value={selected.drafts[selected.drafts.length - 1]?.content ?? ""}
                  onChange={e => updateDraftText(e.target.value)}
                />
              </label>

              <div className="flex items-center justify-between">
                <div className="small">
                  Word count: {(selected.drafts[selected.drafts.length - 1]?.content ?? "").trim().split(/\s+/).filter(Boolean).length}
                </div>
                <div className="flex items-center gap-2">
                  <span className="small">Status</span>
                  <select
                    className="input w-[160px]"
                    value={selected.status}
                    onChange={async e => {
                      if (!book) return;
                      const status = e.target.value as any;
                      const nextParts = book.parts.map(p => p.id === selected.id ? { ...p, status } : p);
                      await save({ ...book, parts: nextParts });
                    }}
                  >
                    <option value="not_started">not started</option>
                    <option value="drafted">drafted</option>
                    <option value="revised">revised</option>
                    <option value="final">final</option>
                  </select>
                </div>
              </div>

              <details className="mt-2">
                <summary className="cursor-pointer small">Show prompt text (for reference)</summary>
                <pre className="mt-2 p-3 rounded border border-zinc-800 bg-zinc-950 whitespace-pre-wrap text-sm">{prompt}</pre>
              </details>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
