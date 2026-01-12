import localforage from "localforage";
import type { Book } from "./types";

const store = localforage.createInstance({ name: "temple-scriptorium" });
const KEY = "books:v1";

export async function listBooks(): Promise<Book[]> {
  return (await store.getItem<Book[]>(KEY)) ?? [];
}

export async function saveBooks(books: Book[]): Promise<void> {
  await store.setItem(KEY, books);
}

export async function upsertBook(book: Book): Promise<void> {
  const books = await listBooks();
  const idx = books.findIndex(b => b.id === book.id);
  const next = [...books];
  if (idx >= 0) next[idx] = book;
  else next.unshift(book);
  await saveBooks(next);
}

export async function getBook(id: string): Promise<Book | undefined> {
  const books = await listBooks();
  return books.find(b => b.id === id);
}

export async function deleteBook(id: string): Promise<void> {
  const books = await listBooks();
  await saveBooks(books.filter(b => b.id !== id));
}

export async function exportBooksJson(): Promise<string> {
  const books = await listBooks();
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), books }, null, 2);
}

export async function importBooksJson(jsonText: string): Promise<void> {
  const parsed = JSON.parse(jsonText) as { books?: Book[] };
  if (!parsed.books || !Array.isArray(parsed.books)) throw new Error("Invalid backup file.");
  await saveBooks(parsed.books);
}
