# Database schema

The `public` schema contains `workbook_downloads` for the current workbook page, alongside the legacy `conversation_submissions` table from the closed 20 Conversations campaign. Row-level security (RLS) is enabled on both tables.

## `public.workbook_downloads`

| Column | Type | Constraints and defaults |
| --- | --- | --- |
| `id` | `uuid` | Primary key; defaults to `gen_random_uuid()` |
| `created_at` | `timestamptz` | Defaults to `now()` |
| `first_name` | `text` | Required; 1 to 100 trimmed characters |
| `email` | `text` | Required; validated for basic email format and length (3 to 254); unique without regard to case or surrounding whitespace |
| `email_updates_consent` | `boolean` | Defaults to `false`; optional updates consent recorded separately |
