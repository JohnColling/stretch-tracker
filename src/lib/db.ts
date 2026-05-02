import Database from "better-sqlite3";
import path from "node:path";

export type Session = {
  id: number;
  date: string;
  duration: number;
  notes: string;
  created_at: string;
};

const dbPath = path.join(process.cwd(), "stretch.db");
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    duration INTEGER NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL
  )
`);

const selectAll = db.prepare(
  "SELECT id, date, duration, notes, created_at FROM sessions ORDER BY date DESC, id DESC"
);
const insertOne = db.prepare(
  "INSERT INTO sessions (date, duration, notes, created_at) VALUES (?, ?, ?, ?)"
);
const deleteOne = db.prepare("DELETE FROM sessions WHERE id = ?");

export function getSessions(): Session[] {
  return selectAll.all() as Session[];
}

export function addSession(input: {
  date: string;
  duration: number;
  notes: string;
}): Session {
  const created_at = new Date().toISOString();
  const result = insertOne.run(
    input.date,
    input.duration,
    input.notes,
    created_at
  );
  return {
    id: Number(result.lastInsertRowid),
    date: input.date,
    duration: input.duration,
    notes: input.notes,
    created_at,
  };
}

export function deleteSession(id: number): boolean {
  const result = deleteOne.run(id);
  return result.changes > 0;
}
