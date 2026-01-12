import { useEffect, useState } from "react";
import type { Book } from "../types";
import { getBook, listBooks, upsertBook } from "../storage";

const ACTIVE_KEY = "activeBookId";

export function useActiveBook() {
  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(ACTIVE_KEY));
  const [book, setBook] = useState<Book | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!activeId) {
        const books = await listBooks();
        if (mounted) setBook(books[0] ?? null);
        if (books[0]) {
          localStorage.setItem(ACTIVE_KEY, books[0].id);
          setActiveId(books[0].id);
        }
        return;
      }
      const b = await getBook(activeId);
      if (mounted) setBook(b ?? null);
    }
    load();
    return () => { mounted = false; };
  }, [activeId]);

  const setActive = (id: string) => {
    localStorage.setItem(ACTIVE_KEY, id);
    setActiveId(id);
  };

  const save = async (next: Book) => {
    next.updatedAt = new Date().toISOString();
    await upsertBook(next);
    setBook(next);
  };

  return { book, setActive, save };
}
