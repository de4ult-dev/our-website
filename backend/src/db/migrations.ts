// Database schema. Each migration runs once, in order, and is recorded in schema_migrations.
// To change the schema later, add a new entry at the end — never edit an old one.
export const migrations: { id: string; sql: string }[] = [
  {
    id: "001_contact_messages",
    sql: `
      CREATE TABLE IF NOT EXISTS contact_messages (
        id         BIGSERIAL PRIMARY KEY,
        name       TEXT NOT NULL,
        email      TEXT NOT NULL,
        phone      TEXT,
        company    TEXT,
        services   TEXT[] NOT NULL DEFAULT '{}',
        budget     TEXT,
        message    TEXT NOT NULL,
        locale     TEXT NOT NULL DEFAULT 'en',
        ip         TEXT,
        user_agent TEXT,
        emailed    BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages (created_at DESC);
    `,
  },
  {
    id: "002_message_status",
    sql: `
      ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'new';
      CREATE INDEX IF NOT EXISTS contact_messages_status_idx ON contact_messages (status);
    `,
  },
];
