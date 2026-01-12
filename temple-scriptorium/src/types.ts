export type Status = "not_started" | "drafted" | "revised" | "final";

export type Draft = {
  id: string;
  version: number;
  content: string;
  createdAt: string;
};

export type Part = {
  id: string;
  chapterId: string;
  index: number;
  title: string;
  summary: string;
  beats: string[];
  status: Status;
  drafts: Draft[];
};

export type Chapter = {
  id: string;
  bookId: string;
  index: number;
  title: string;
  summary: string;
  beats: string[];
};

export type Book = {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  tone: string;
  rules: string;
  chapters: Chapter[];
  parts: Part[];
  createdAt: string;
  updatedAt: string;
};
