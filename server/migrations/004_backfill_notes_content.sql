-- 003 did not copy old note text into content. Backfill it.
UPDATE notes SET content = body WHERE content IS NULL;