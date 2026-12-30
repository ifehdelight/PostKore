-- Align persona_memories.source with the backend/frontend vocabulary:
-- user_added | user_edited | learned (docs/05 §8.9, docs/06 §7).
-- Legacy values are converted without deleting or rewriting other fields:
--   explicit  -> user_added (explicitly supplied by the user)
--   observed  -> learned    (system observed the pattern)
--   inferred  -> learned    (system inferred the pattern)
--
-- Order matters:
--   1. Drop the old CHECK constraint first so legacy values can be converted.
--   2. Convert legacy source values.
--   3. Add the replacement CHECK constraint.
-- The explicit transaction makes the whole migration atomic.

begin;

alter table public.persona_memories
  drop constraint if exists persona_memories_source_check;

update public.persona_memories
set source = case source
  when 'explicit' then 'user_added'
  when 'observed' then 'learned'
  when 'inferred' then 'learned'
  else source
end
where source in ('explicit', 'observed', 'inferred');

alter table public.persona_memories
  add constraint persona_memories_source_check
  check (source in ('user_added', 'user_edited', 'learned'));

commit;
