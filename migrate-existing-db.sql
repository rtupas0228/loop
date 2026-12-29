-- Run once on the original Loop database, instead of schema.sql.
ALTER TABLE messages ADD COLUMN reply_to INTEGER REFERENCES messages(id);
ALTER TABLE messages ADD COLUMN media_key TEXT;
ALTER TABLE messages ADD COLUMN media_type TEXT;
ALTER TABLE messages ADD COLUMN media_name TEXT;
ALTER TABLE messages ADD COLUMN deleted_at INTEGER;
CREATE INDEX IF NOT EXISTS messages_deleted ON messages(room_id, deleted_at);
