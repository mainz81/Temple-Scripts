import React, { useMemo, useState } from "react";
import { useActiveBook } from "./useActiveBook";
import { bookToMarkdown } from "../forge";
import { exportBookToDocx } from "../exportDocx";
import { exportBooksJson, importBooksJson } from "../storage";

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ExportPage() {
  const { book } = useActiveBook();
  const [includePlaceholders, setIncludePlaceholders] = useState(false);
  const [includeToc, setIncludeToc] = useState(true);

  const md = useMemo(() => book ? bookToMarkdown(book, { includePlaceholders }) : "", [book, includePlaceholders]);

  if (!book) return <div className="card">No active book. Go to Dashboard and set one active.</div>;

  return (
    <div className="grid gap-6">
      <div className="card">
        <div className="h1 mb-1">Export</div>
        <div className="small mb-4">Export your manuscript as DOCX, Markdown, or a full JSON backup.</div>

        <div className="flex flex-wrap gap-4 items-center mb-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includePlaceholders} onChange={e=>setIncludePlaceholders(e.target.checked)} />
            <span className="small">Include placeholders for unwritten parts</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={includeToc} onChange={e=>setIncludeToc(e.target.checked)} />
            <span className="small">Include Table of Contents</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={()=>exportBookToDocx(book, { includePlaceholders, includeToc })}>Export DOCX</button>
          <button className="btn" onClick={()=>downloadText(`${book.title.replace(/\s+/g,"_")}.md`, md)}>Export Markdown</button>
          <button className="btn" onClick={async ()=>downloadText("temple_scriptorium_backup.json", await exportBooksJson())}>Export JSON Backup</button>
        </div>
      </div>

      <div className="card">
        <div className="h2 mb-2">Import Backup (JSON)</div>
        <div className="small mb-3">Paste a previously exported JSON file to restore your books.</div>
        <ImportBox />
      </div>

      <div className="card">
        <div className="h2 mb-2">Markdown Preview</div>
        <pre className="p-3 rounded border border-zinc-800 bg-zinc-950 whitespace-pre-wrap text-sm max-h-[55vh] overflow-auto">{md}</pre>
      </div>
    </div>
  );
}

function ImportBox() {
  const [text, setText] = useState("");
  return (
    <div className="grid gap-2">
      <textarea className="textarea" value={text} onChange={e=>setText(e.target.value)} placeholder="Paste backup JSON here..." />
      <div className="flex gap-2">
        <button className="btn-primary" onClick={async ()=>{
          try {
            await importBooksJson(text);
            alert("Imported! Go to Dashboard to pick your active book.");
          } catch (e:any) {
            alert(e?.message ?? "Import failed.");
          }
        }}>Import</button>
        <button className="btn" onClick={()=>setText("")}>Clear</button>
      </div>
    </div>
  );
}
