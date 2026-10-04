-- thaha — 0005 · community interaction: votes count, replies visible to their
-- author, own-vote reads.
--
-- Read-after 0004. The app gains real write paths for discussions and helpful
-- votes; three small policy/trigger gaps had to close first:
--
--   1. votes: INSERT/DELETE policies existed, but no SELECT — RLS hid a user's
--      own votes from them, so "toggle my vote off" was impossible. Own reads
--      are now allowed.
--   2. votes never touched the tallies they exist for: reviews.helpful_count,
--      threads.votes and thread_replies.votes were dead columns while the UI
--      incremented numbers in browser state. A security-definer trigger now
--      maintains all three on vote insert/delete. (Authors cannot forge the
--      counts: 0004's guard triggers still reject author-written changes, and
--      a voter who is the author simply cannot vote on their own content.)
--   3. thread_replies default to moderation 'pending', but only approved
--      replies were readable — a fresh reply fell into a void its author
--      could not even see. Authors can now read their own replies (pending or
--      not); approval still gatekeeps the public.

-- ---------------------------------------------------------------------------
-- 1. votes: own reads (toggle support)
-- ---------------------------------------------------------------------------

create policy "read own votes" on public.votes
  for select using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 2. votes -> tallies
-- ---------------------------------------------------------------------------

create or replace function public.apply_vote_tally() returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    if new.target_kind = 'review' then
      -- helpful_count counts helpfuls only: a -1 weight is a "not helpful"
      -- and must not fabricate helpfulness by subtraction either.
      update public.reviews
         set helpful_count = greatest(0, helpful_count + greatest(new.weight, 0))
       where id = new.target_id;
    elsif new.target_kind = 'thread' then
      update public.threads set votes = votes + new.weight where id = new.target_id;
    elsif new.target_kind = 'reply' then
      update public.thread_replies set votes = votes + new.weight where id = new.target_id;
    end if;
  elsif TG_OP = 'DELETE' then
    if old.target_kind = 'review' then
      update public.reviews
         set helpful_count = greatest(0, helpful_count - greatest(old.weight, 0))
       where id = old.target_id;
    elsif old.target_kind = 'thread' then
      update public.threads set votes = votes - old.weight where id = old.target_id;
    elsif old.target_kind = 'reply' then
      update public.thread_replies set votes = votes - old.weight where id = old.target_id;
    end if;
  end if;
  return null; -- AFTER trigger, row already settled
end $$;

drop trigger if exists t_votes_tally on public.votes;
create trigger t_votes_tally after insert or delete on public.votes
  for each row execute function public.apply_vote_tally();

-- ---------------------------------------------------------------------------
-- 3. thread_replies: authors see their own (incl. pending) replies
-- ---------------------------------------------------------------------------

create policy "own reply" on public.thread_replies
  for select using (auth.uid() = author_id);
