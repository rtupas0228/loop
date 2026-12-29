CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT NOT NULL REFERENCES rooms(id),
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  nonce TEXT NOT NULL,
  UNIQUE(room_id, author_id, nonce)
);
CREATE INDEX IF NOT EXISTS messages_room_id ON messages(room_id, id);
CREATE INDEX IF NOT EXISTS messages_rate ON messages(room_id, author_id, created_at);
