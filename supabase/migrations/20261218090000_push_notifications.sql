-- Push notifications.
--   push_subscriptions     one row per device (endpoint + keys + language), own rows only
--   notification_settings  the 5 switches (no row = everything on)
--   notification_queue     friend quizzes (sent bundled once an hour) and drops (bundled, sent when nothing new for 3 min)
--   notification_log       what was sent, for the 3-per-day limit on friends' quiz results
--   push_exam_sent         exam reminders already sent (no doubles)
-- Texts are written by the Edge Function "send-push" in the device's language; SQL only decides who gets what.
-- Exam reminders, friend requests and all drops always go through; only friends' quiz results respect
-- the 3-per-day limit. Drops and friends' quizzes wait during the night (22:00–08:00 Cairo).
-- Secrets live in Vault (not in this file): push_internal_token, push_drop_token, vapid_public_key,
-- vapid_private_key. Only the Edge Function (service role) can read them, through push_config().

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- ---------- tables ----------
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null unique check (endpoint like 'https://%' and length(endpoint) < 2000),
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  lang text not null default 'de' check (lang in ('de', 'en', 'ar')),
  user_agent text check (length(user_agent) < 500),
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own subscriptions: read" on public.push_subscriptions;
create policy "own subscriptions: read" on public.push_subscriptions for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own subscriptions: delete" on public.push_subscriptions;
create policy "own subscriptions: delete" on public.push_subscriptions for delete to authenticated using (user_id = (select auth.uid()));
-- inserts/updates go through save_push_subscription() (a device can move to another account)

create table if not exists public.notification_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  exams boolean not null default true,
  flashcards boolean not null default true,
  friends boolean not null default true,
  friend_quizzes boolean not null default true,
  drops boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.notification_settings enable row level security;
drop policy if exists "own settings: read" on public.notification_settings;
create policy "own settings: read" on public.notification_settings for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "own settings: insert" on public.notification_settings;
create policy "own settings: insert" on public.notification_settings for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "own settings: update" on public.notification_settings;
create policy "own settings: update" on public.notification_settings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table if not exists public.notification_queue (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('friend_quiz', 'drop')),
  recipient uuid references auth.users (id) on delete cascade,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists notification_queue_open on public.notification_queue (kind) where sent_at is null;
alter table public.notification_queue enable row level security;

create table if not exists public.notification_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  sent_at timestamptz not null default now()
);
create index if not exists notification_log_user on public.notification_log (user_id, sent_at);
alter table public.notification_log enable row level security;

create table if not exists public.push_exam_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  ref text not null,
  which smallint not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, ref, which)
);
alter table public.push_exam_sent enable row level security;

revoke all on public.notification_queue, public.notification_log, public.push_exam_sent from anon, authenticated;

-- ---------- device subscriptions ----------
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_lang text, p_user_agent text default null)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  -- the same device signed in with another account before: it now belongs to this one
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id <> auth.uid();
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, lang, user_agent)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, case when p_lang in ('de', 'en', 'ar') then p_lang else 'de' end, left(p_user_agent, 400))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, lang = excluded.lang, user_agent = excluded.user_agent, last_seen = now();
end;
$$;
revoke execute on function public.save_push_subscription(text, text, text, text, text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text, text, text) to authenticated;

-- ---------- helpers ----------
create or replace function public.push_pref(p_user uuid, p_kind text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case p_kind when 'exams' then exams when 'flashcards' then flashcards when 'friends' then friends
                       when 'friend_quizzes' then friend_quizzes when 'drops' then drops end
    from public.notification_settings where user_id = p_user), true);
$$;

create or replace function public.push_has_device(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.push_subscriptions where user_id = p_user);
$$;

-- core subjects for everyone, electives only for those who take them (everything if not chosen yet)
create or replace function public.push_takes(p_electives text[], p_subject text)
returns boolean language sql immutable as $$
  select p_subject is null or p_subject not in ('kunst', 'musik', 'physik', 'arabisch', 'bio')
         or p_electives is null or cardinality(p_electives) = 0 or p_subject = any (p_electives);
$$;

-- "11a-11c" -> {11a,11b,11c}, "11d" -> {11d}, "" -> null (everyone); same as examClasses() in lib/exams.ts
create or replace function public.push_exam_classes(p text)
returns text[] language plpgsql immutable as $$
declare
  t text := lower(trim(coalesce(p, '')));
  v_out text[] := '{}';
  m text[];
  c int;
begin
  if t = '' then return null; end if;
  for m in select regexp_matches(t, '(\d{1,2})([a-z])\s*[-–]\s*(?:\d{1,2})?([a-z])', 'g') loop
    for c in ascii(m[2])..ascii(m[3]) loop v_out := v_out || (m[1] || chr(c)); end loop;
  end loop;
  for m in select regexp_matches(regexp_replace(t, '(\d{1,2})([a-z])\s*[-–]\s*(?:\d{1,2})?([a-z])', ' ', 'g'), '(\d{1,2})([a-z])', 'g') loop
    v_out := v_out || (m[1] || m[2]);
  end loop;
  return case when cardinality(v_out) = 0 then null else v_out end;
end;
$$;

-- isMyExam() from lib/exams.ts: class, subject choice and Art teacher
create or replace function public.push_exam_is_mine(p_subject text, p_title text, p_classes text, p_class text, p_electives text[], p_teacher text)
returns boolean language sql immutable as $$
  select (public.push_exam_classes(p_classes) is null or p_class is null or lower(p_class) = any (public.push_exam_classes(p_classes)))
     and public.push_takes(p_electives, p_subject)
     and (p_subject <> 'kunst' or lower(trim(coalesce(p_title, ''))) not in ('kng', 'mcm')
          or lower(trim(coalesce(p_title, ''))) = lower(coalesce(p_teacher, '')));
$$;

-- hands notifications to the Edge Function (async) and logs them
create or replace function public.push_send(p jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_token text;
begin
  if p is null or jsonb_typeof(p) <> 'array' or jsonb_array_length(p) = 0 then return; end if;
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'push_internal_token';
  if v_token is null then raise warning 'push_send: no push_internal_token in vault'; return; end if;
  perform net.http_post(
    url := 'https://iyktbfuannflrtlubxyi.supabase.co/functions/v1/send-push',
    body := jsonb_build_object('mode', 'send', 'notifications', p),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-token', v_token),
    timeout_milliseconds := 20000);
  insert into public.notification_log (user_id, kind)
  select (e ->> 'user_id')::uuid, e ->> 'kind' from jsonb_array_elements(p) e;
end;
$$;

-- ---------- friend requests: right away ----------
create or replace function public.push_on_friendship()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_to uuid; v_from uuid; v_kind text; v_name text;
begin
  begin
    if tg_op = 'INSERT' and new.status = 'pending' then
      v_to := new.addressee; v_from := new.requester; v_kind := 'friend_request';
    elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status = 'accepted' then
      v_to := new.requester; v_from := new.addressee; v_kind := 'friend_accept';
    else
      return null;
    end if;
    if not public.push_has_device(v_to) or not public.push_pref(v_to, 'friends') then return null; end if;
    select coalesce(nullif(trim(nickname), ''), 'Study Hub') into v_name from public.profiles where user_id = v_from;
    perform public.push_send(jsonb_build_array(jsonb_build_object(
      'user_id', v_to, 'kind', v_kind, 'url', 'friends/', 'tag', v_kind || '-' || v_from,
      'data', jsonb_build_object('name', coalesce(v_name, 'Study Hub')))));
  exception when others then
    raise warning 'push_on_friendship: %', sqlerrm; -- never block the friend request itself
  end;
  return null;
end;
$$;
drop trigger if exists push_friendship on public.friendships;
create trigger push_friendship after insert or update of status on public.friendships
  for each row execute function public.push_on_friendship();

-- ---------- a friend finished a quiz: queued, sent bundled once an hour ----------
create or replace function public.push_on_attempt()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    if old.submitted_at is null and new.submitted_at is not null and coalesce(new.max_score, 0) > 0 then
      insert into public.notification_queue (kind, recipient, payload)
      select 'friend_quiz', f.other,
             jsonb_build_object('friend', new.user_id, 'quiz', new.quiz_id, 'pct', round(100 * new.score / new.max_score))
      from (select case when requester = new.user_id then addressee else requester end as other
            from public.friendships
            where status = 'accepted' and (requester = new.user_id or addressee = new.user_id)) f;
    end if;
  exception when others then
    raise warning 'push_on_attempt: %', sqlerrm;
  end;
  return null;
end;
$$;
drop trigger if exists push_attempt on public.attempts;
create trigger push_attempt after update of submitted_at on public.attempts
  for each row execute function public.push_on_attempt();

-- ---------- drops: new quizzes, decks and exam dates (Lernseiten come from the deploy) ----------
create or replace function public.push_on_drop()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    if tg_table_name = 'quizzes' then
      insert into public.notification_queue (kind, payload) values ('drop', jsonb_build_object(
        'type', case when new.kind = 'mock' then 'mock' else 'quiz' end, 'id', new.id, 'subject', new.subject,
        'title', coalesce(nullif(trim(new.topic), ''), new.title)));
    elsif tg_table_name = 'decks' then
      insert into public.notification_queue (kind, payload) values ('drop', jsonb_build_object(
        'type', 'deck', 'id', new.id, 'subject', new.subject, 'title', coalesce(nullif(trim(new.topic), ''), new.title)));
    elsif tg_table_name = 'school_exams' then
      insert into public.notification_queue (kind, payload) values ('drop', jsonb_build_object(
        'type', 'exam', 'id', new.id, 'subject', new.subject, 'title', coalesce(new.title, ''),
        'classes', coalesce(new.classes, ''), 'date', new.exam_date));
    end if;
  exception when others then
    raise warning 'push_on_drop: %', sqlerrm;
  end;
  return null;
end;
$$;
drop trigger if exists push_drop on public.quizzes;
create trigger push_drop after insert on public.quizzes for each row execute function public.push_on_drop();
drop trigger if exists push_drop on public.decks;
create trigger push_drop after insert on public.decks for each row execute function public.push_on_drop();
drop trigger if exists push_drop on public.school_exams;
create trigger push_drop after insert on public.school_exams for each row execute function public.push_on_drop();

-- adds link and number of questions/cards (counted when sending, after everything is inserted)
create or replace function public.push_enrich_drop(p jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_id uuid; v_n int;
begin
  case p ->> 'type'
    when 'quiz', 'mock' then
      v_id := (p ->> 'id')::uuid;
      select coalesce(nullif(q.draw_count, 0), (select count(*)::int from public.quiz_questions qq where qq.quiz_id = q.id))
        into v_n from public.quizzes q where q.id = v_id;
      return p || jsonb_build_object('url', 'practice/quiz/?id=' || v_id, 'n', coalesce(v_n, 0));
    when 'deck' then
      v_id := (p ->> 'id')::uuid;
      select count(*)::int into v_n from public.cards where deck_id = v_id;
      return p || jsonb_build_object('url', 'practice/deck/?id=' || v_id, 'n', coalesce(v_n, 0));
    when 'page' then
      return p || jsonb_build_object('url', 'library/' || (p ->> 'subject') || '/' || (p ->> 'id') || '/');
    else
      return p || jsonb_build_object('url', 'exams/');
  end case;
end;
$$;

-- every 5 minutes: once nothing new came in for 3 minutes, everything waiting goes out as one notification per user
-- p_force (tests only) skips the 3-minute wait and the night pause
create or replace function public.push_flush_drops(p_force boolean default false)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_hour int := extract(hour from now() at time zone 'Africa/Cairo');
  v_today date := (now() at time zone 'Africa/Cairo')::date;
  v_ids bigint[]; v_items jsonb; v_mine jsonb; v_out jsonb := '[]'; u record;
begin
  if not exists (select 1 from public.notification_queue where kind = 'drop' and sent_at is null) then return; end if;
  if not p_force then
    if exists (select 1 from public.notification_queue where kind = 'drop' and sent_at is null and created_at > now() - interval '3 minutes') then return; end if;
    if v_hour >= 22 or v_hour < 8 then return; end if; -- night: wait until 08:00
  end if;

  select array_agg(id order by id), jsonb_agg(public.push_enrich_drop(payload) order by id)
    into v_ids, v_items
  from public.notification_queue where kind = 'drop' and sent_at is null;
  update public.notification_queue set sent_at = now() where id = any (v_ids);

  for u in
    select p.user_id, p.electives, p.school_class, p.art_teacher
    from public.profiles p where public.push_has_device(p.user_id)
  loop
    select jsonb_agg(i) into v_mine
    from jsonb_array_elements(v_items) i
    where public.push_takes(u.electives, i ->> 'subject')
      and case i ->> 'type'
            when 'deck' then public.push_pref(u.user_id, 'flashcards')
            when 'exam' then public.push_pref(u.user_id, 'exams') and (i ->> 'date')::date >= v_today
                             and public.push_exam_is_mine(i ->> 'subject', i ->> 'title', i ->> 'classes', u.school_class, u.electives, u.art_teacher)
            else public.push_pref(u.user_id, 'drops')
          end;
    continue when v_mine is null;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'user_id', u.user_id, 'kind', 'drop', 'tag', 'drop-' || v_ids[1],
      'url', case when jsonb_array_length(v_mine) = 1 then v_mine -> 0 ->> 'url' else '' end,
      'data', jsonb_build_object('items', v_mine)));
  end loop;
  perform public.push_send(v_out);
end;
$$;

-- once an hour (08–22 Cairo): friends' quiz results, bundled; max 3 notifications a day count here
create or replace function public.push_flush_friend_quizzes()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_day_start timestamptz := date_trunc('day', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
  r record; v_items jsonb; v_out jsonb := '[]';
begin
  for r in
    select q.recipient, array_agg(q.id) as ids
    from public.notification_queue q where q.kind = 'friend_quiz' and q.sent_at is null
    group by q.recipient
  loop
    update public.notification_queue set sent_at = now() where id = any (r.ids);
    continue when r.recipient is null or not public.push_has_device(r.recipient) or not public.push_pref(r.recipient, 'friend_quizzes');
    continue when (select count(*) from public.notification_log l where l.user_id = r.recipient and l.sent_at >= v_day_start) >= 3;

    select jsonb_agg(x order by (x ->> 'pct')::int desc) into v_items
    from (
      select distinct on (q.payload ->> 'friend', q.payload ->> 'quiz')
             jsonb_build_object('name', coalesce(nullif(trim(fp.nickname), ''), '?'), 'subject', z.subject,
                                'pct', (q.payload ->> 'pct')::int, 'quiz', z.id) as x
      from public.notification_queue q
      join public.quizzes z on z.id = (q.payload ->> 'quiz')::uuid
      left join public.profiles fp on fp.user_id = (q.payload ->> 'friend')::uuid
      left join public.profiles me on me.user_id = r.recipient
      where q.id = any (r.ids)
        and public.push_takes(me.electives, z.subject)
        and exists (select 1 from public.friendships f where f.status = 'accepted'
                    and ((f.requester = r.recipient and f.addressee = (q.payload ->> 'friend')::uuid)
                      or (f.addressee = r.recipient and f.requester = (q.payload ->> 'friend')::uuid)))
      order by q.payload ->> 'friend', q.payload ->> 'quiz', (q.payload ->> 'pct')::int desc
    ) s;
    continue when v_items is null;

    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'user_id', r.recipient, 'kind', 'friend_quiz', 'tag', 'friend-quiz',
      'url', case when jsonb_array_length(v_items) = 1 then 'practice/quiz/?id=' || (v_items -> 0 ->> 'quiz') else 'practice/' end,
      'data', jsonb_build_object('items', v_items)));
  end loop;
  perform public.push_send(v_out);
end;
$$;

-- 18:00 Cairo: 3 days before and the day before each of your exams
create or replace function public.push_exam_reminders()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_today date := (now() at time zone 'Africa/Cairo')::date;
  r record; v_which int; v_cards int; v_deck uuid; v_mini boolean; v_out jsonb := '[]';
begin
  for r in
    with users as (
      select p.user_id, p.electives, p.school_class, p.art_teacher from public.profiles p
      where public.push_has_device(p.user_id) and public.push_pref(p.user_id, 'exams')
    ), ex as (
      select u.user_id, e.subject, e.exam_date, 'school:' || e.id as ref
      from users u join public.school_exams e on e.exam_date in (v_today + 1, v_today + 3)
      where public.push_exam_is_mine(e.subject, e.title, e.classes, u.school_class, u.electives, u.art_teacher)
      union all
      select x.user_id, x.subject, x.exam_date, 'own:' || x.id
      from public.exams x join users u on u.user_id = x.user_id
      where x.exam_date in (v_today + 1, v_today + 3) and coalesce(x.status, '') not in ('done', 'cancelled')
    )
    select distinct on (user_id, subject, exam_date) * from ex order by user_id, subject, exam_date, ref
  loop
    v_which := case when r.exam_date = v_today + 3 then 3 else 1 end;
    insert into public.push_exam_sent (user_id, ref, which) values (r.user_id, r.ref, v_which) on conflict do nothing;
    continue when not found;
    if v_which = 3 then
      v_cards := 0; v_deck := null;
      if public.push_pref(r.user_id, 'flashcards') then
        select count(*)::int, (array_agg(c.deck_id order by d.created_at))[1] into v_cards, v_deck
        from public.cards c join public.decks d on d.id = c.deck_id
        where d.subject = r.subject
          and not exists (select 1 from public.card_reviews cr where cr.user_id = r.user_id and cr.card_id = c.id);
      end if;
      v_out := v_out || jsonb_build_array(jsonb_build_object(
        'user_id', r.user_id, 'kind', 'exam_3d', 'tag', 'exam-' || r.ref,
        'url', case when v_cards > 0 then 'practice/deck/?id=' || v_deck else 'exams/' end,
        'data', jsonb_build_object('subject', r.subject, 'date', r.exam_date, 'cards', v_cards)));
    else
      v_mini := exists (select 1 from public.quizzes q where q.subject = r.subject and q.kind = 'mini');
      v_out := v_out || jsonb_build_array(jsonb_build_object(
        'user_id', r.user_id, 'kind', 'exam_1d', 'tag', 'exam-' || r.ref,
        'url', 'library/' || r.subject || '/',
        'data', jsonb_build_object('subject', r.subject, 'date', r.exam_date, 'mini', v_mini)));
    end if;
  end loop;
  perform public.push_send(v_out);
end;
$$;

create or replace function public.push_hourly()
returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_hour int := extract(hour from now() at time zone 'Africa/Cairo');
begin
  if v_hour between 8 and 21 then
    begin perform public.push_flush_friend_quizzes(); exception when others then raise warning 'friend quizzes: %', sqlerrm; end;
  end if;
  if v_hour = 18 then
    begin perform public.push_exam_reminders(); exception when others then raise warning 'exam reminders: %', sqlerrm; end;
  end if;
end;
$$;

-- secrets for the Edge Function (service role only)
create or replace function public.push_config()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(name, decrypted_secret), '{}')
  from vault.decrypted_secrets
  where name in ('push_internal_token', 'push_drop_token', 'vapid_public_key', 'vapid_private_key');
$$;
revoke execute on function public.push_config() from public, anon, authenticated;
grant execute on function public.push_config() to service_role;

-- internal only
revoke execute on function public.push_pref(uuid, text), public.push_has_device(uuid), public.push_send(jsonb),
  public.push_enrich_drop(jsonb), public.push_flush_drops(boolean), public.push_flush_friend_quizzes(),
  public.push_exam_reminders(), public.push_hourly(), public.push_on_friendship(), public.push_on_attempt(),
  public.push_on_drop() from public, anon, authenticated;

-- ---------- timers (pg_cron runs in UTC; the functions check the Cairo clock themselves) ----------
select cron.unschedule(jobid) from cron.job where jobname in ('studyhub-push-hourly', 'studyhub-push-drops');
select cron.schedule('studyhub-push-hourly', '1 * * * *', 'select public.push_hourly()');
select cron.schedule('studyhub-push-drops', '*/5 * * * *', 'select public.push_flush_drops()');

-- table rights (this project has no default grants for new tables)
grant select, delete on public.push_subscriptions to service_role;
grant insert on public.notification_queue to service_role;
grant select on public.admins to service_role;
grant select, insert, update, delete on public.notification_settings to authenticated;
grant select, delete on public.push_subscriptions to authenticated;

alter function public.push_takes(text[], text) set search_path = '';
alter function public.push_exam_classes(text) set search_path = '';
alter function public.push_exam_is_mine(text, text, text, text, text[], text) set search_path = '';
