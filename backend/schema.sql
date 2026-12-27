-- Rodix backend: accounts, sessions, profiles, avatar, marketplace, ownership.
-- Tables live in the private "rodix" schema. The website can only reach them
-- through the rodix_* functions at the bottom, which do every check themselves.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema rodix;
revoke all on schema rodix from public;

create table rodix.accounts (
  id            bigint generated always as identity primary key,
  username      text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  password_hash text not null,
  description   text not null default '' check (length(description) <= 500),
  balance       int  not null default 100 check (balance >= 0),
  streak        int  not null default 0,
  last_claim    date,
  created_at    timestamptz not null default now()
);
create unique index accounts_username_key on rodix.accounts (lower(username));

create table rodix.sessions (            -- only a hash of the token is stored
  token_hash bytea primary key,
  account_id bigint not null references rodix.accounts on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);
create index sessions_account_idx on rodix.sessions (account_id);

create table rodix.assets (
  id      int primary key,
  name    text not null,
  kind    text not null default 'outfit',
  color   text not null,
  price   int  not null check (price >= 0),
  on_sale boolean not null default true
);
create table rodix.ownership (
  account_id  bigint not null references rodix.accounts on delete cascade,
  asset_id    int    not null references rodix.assets,
  price_paid  int    not null,
  acquired_at timestamptz not null default now(),
  primary key (account_id, asset_id)
);
create index ownership_asset_idx on rodix.ownership (asset_id);
create table rodix.avatars (              -- can only wear something you own
  account_id bigint primary key references rodix.accounts on delete cascade,
  asset_id   int not null,
  foreign key (account_id, asset_id) references rodix.ownership on delete cascade
);
create index avatars_owned_idx on rodix.avatars (account_id, asset_id);
create table rodix.favorites (
  account_id bigint not null references rodix.accounts on delete cascade,
  game_id    int    not null check (game_id between 0 and 9999),
  primary key (account_id, game_id)
);
create table rodix.attempts (             -- for rate limits; old rows are cleared
  bucket text not null,
  at     timestamptz not null default now()
);
create index attempts_idx on rodix.attempts (bucket, at);

-- Extra lock: even if someone grants schema access later, rows stay hidden.
alter table rodix.accounts  enable row level security;
alter table rodix.sessions  enable row level security;
alter table rodix.assets    enable row level security;
alter table rodix.ownership enable row level security;
alter table rodix.avatars   enable row level security;
alter table rodix.favorites enable row level security;
alter table rodix.attempts  enable row level security;

insert into rodix.assets (id, name, color, price) values
  (1,'Classic Blue','#579aff',25), (2,'Sunset Orange','#ff984e',25),
  (3,'Forest Green','#51bb7d',25), (4,'Royal Purple','#a779f5',25);

-- ---------- private helpers ----------
create function rodix.fail(msg text) returns jsonb language sql immutable set search_path = ''
as $$ select jsonb_build_object('ok', false, 'error', msg) $$;

create function rodix.token_hash(token text) returns bytea language sql immutable set search_path = ''
as $$ select extensions.digest(coalesce(token,''), 'sha256') $$;

create function rodix.visitor() returns text language sql stable set search_path = ''
as $$ select encode(extensions.digest(h, 'sha256'), 'hex') from (
  select nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip' as h) x $$;

create function rodix.too_many(b text, max_hits int, span interval) returns boolean
language sql stable set search_path = ''
as $$ select b is not null and
  (select count(*) from rodix.attempts where bucket = b and at > now() - span) >= max_hits $$;

create function rodix.hit(b text) returns void language plpgsql set search_path = '' as $$
begin
  delete from rodix.attempts where at < now() - interval '1 day';
  if b is not null then insert into rodix.attempts (bucket) values (b); end if;
end $$;

create function rodix.account_for(token text) returns bigint language sql stable set search_path = ''
as $$ select account_id from rodix.sessions
      where token_hash = rodix.token_hash(token) and expires_at > now() $$;

create function rodix.password_problem(username text, password text) returns text
language sql immutable set search_path = '' as $$
  select case
    when password is null or length(password) < 8 then 'Password must be at least 8 characters'
    when octet_length(password) > 72 then 'Password is too long'
    when lower(password) = lower(username) then 'Password must not be your username'
    when lower(password) in ('password123','password1','rodix123','qwerty123','abc12345','12345678a')
      then 'That password is too easy to guess'
    when password ~ '^[0-9]+$' or password ~ '^[A-Za-z]+$' then 'Mix letters with numbers or symbols'
  end $$;

create function rodix.new_session(acct bigint) returns text language plpgsql set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from rodix.sessions where account_id = acct and expires_at < now();
  insert into rodix.sessions (token_hash, account_id) values (rodix.token_hash(t), acct);
  return t;
end $$;

create function rodix.private_view(acct bigint) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('ok', true, 'id', a.id, 'username', a.username,
    'description', a.description, 'balance', a.balance, 'streak', a.streak,
    'can_claim', a.last_claim is distinct from (now() at time zone 'utc')::date,
    'wearing', (select asset_id from rodix.avatars where account_id = a.id),
    'owned', (select coalesce(jsonb_agg(asset_id order by asset_id), '[]') from rodix.ownership where account_id = a.id),
    'favorites', (select coalesce(jsonb_agg(game_id order by game_id), '[]') from rodix.favorites where account_id = a.id))
  from rodix.accounts a where a.id = acct $$;

-- ---------- public API ----------
create function public.rodix_signup(username text, password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare acct bigint; problem text; who text := 'signup:' || rodix.visitor();
begin
  if username is null or username !~ '^[A-Za-z0-9_]{3,20}$' then
    return rodix.fail('Username must be 3-20 letters, numbers or _'); end if;
  if lower(username) ~ '^(rodix|admin|administrator|moderator|system|support|staff|owner)[0-9_]*$' then
    return rodix.fail('That username is reserved'); end if;
  problem := rodix.password_problem(username, password);
  if problem is not null then return rodix.fail(problem); end if;
  if rodix.too_many(who, 5, interval '1 hour') then
    return rodix.fail('Too many new accounts. Try again later'); end if;
  begin
    insert into rodix.accounts (username, password_hash)
    values (rodix_signup.username, extensions.crypt(password, extensions.gen_salt('bf', 10)))
    returning id into acct;
  exception when unique_violation then return rodix.fail('That username is taken');
  end;
  perform rodix.hit(who);
  return rodix.private_view(acct) || jsonb_build_object('token', rodix.new_session(acct));
end $$;

create function public.rodix_login(username text, password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a rodix.accounts; ub text := 'login:' || lower(left(username, 20)); vb text := 'login-ip:' || rodix.visitor();
begin
  if rodix.too_many(ub, 8, interval '5 minutes') or rodix.too_many(vb, 40, interval '10 minutes') then
    return rodix.fail('Too many tries. Wait a few minutes'); end if;
  select * into a from rodix.accounts x where lower(x.username) = lower(rodix_login.username);
  if a.id is null or password is null or octet_length(password) > 72
     or extensions.crypt(password, a.password_hash) is distinct from a.password_hash then
    perform rodix.hit(ub); perform rodix.hit(vb);
    return rodix.fail('Wrong username or password');
  end if;
  return rodix.private_view(a.id) || jsonb_build_object('token', rodix.new_session(a.id));
end $$;

create function public.rodix_logout(token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  delete from rodix.sessions where token_hash = rodix.token_hash(token);
  return '{"ok":true}';
end $$;

create function public.rodix_me(token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(rodix.private_view(rodix.account_for(token)), rodix.fail('Please log in')) $$;

create function public.rodix_change_password(token text, old_password text, new_password text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a rodix.accounts; problem text; b text;
begin
  select * into a from rodix.accounts where id = rodix.account_for(token);
  if a.id is null then return rodix.fail('Please log in'); end if;
  b := 'chpass:' || a.id;
  if rodix.too_many(b, 8, interval '5 minutes') then return rodix.fail('Too many tries. Wait a few minutes'); end if;
  if old_password is null or extensions.crypt(old_password, a.password_hash) is distinct from a.password_hash then
    perform rodix.hit(b); return rodix.fail('Old password is wrong'); end if;
  problem := rodix.password_problem(a.username, new_password);
  if problem is not null then return rodix.fail(problem); end if;
  update rodix.accounts set password_hash = extensions.crypt(new_password, extensions.gen_salt('bf', 10)) where id = a.id;
  delete from rodix.sessions where account_id = a.id;      -- signs out every other device
  return rodix.private_view(a.id) || jsonb_build_object('token', rodix.new_session(a.id));
end $$;

create function public.rodix_set_description(token text, description text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare acct bigint := rodix.account_for(token);
begin
  if acct is null then return rodix.fail('Please log in'); end if;
  if length(coalesce(rodix_set_description.description, '')) > 500 then return rodix.fail('Keep it under 500 characters'); end if;
  update rodix.accounts a set description = coalesce(rodix_set_description.description, '') where a.id = acct;
  return rodix.private_view(acct);
end $$;

create function public.rodix_user(username text) returns jsonb   -- what anyone may see
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('ok', true, 'id', a.id, 'username', a.username,
      'description', a.description, 'joined', a.created_at::date,
      'wearing', (select asset_id from rodix.avatars where account_id = a.id))
    from rodix.accounts a where lower(a.username) = lower(rodix_user.username)), rodix.fail('User not found')) $$;

create function public.rodix_catalog() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ok', true, 'items', coalesce(jsonb_agg(
    jsonb_build_object('id', id, 'name', name, 'kind', kind, 'color', color, 'price', price) order by id), '[]'))
  from rodix.assets where on_sale $$;

create function public.rodix_buy(token text, asset int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare acct bigint := rodix.account_for(token); cost int; have int;
begin
  if acct is null then return rodix.fail('Please log in'); end if;
  select price into cost from rodix.assets where id = asset and on_sale;
  if cost is null then return rodix.fail('Item is not for sale'); end if;
  select balance into have from rodix.accounts where id = acct for update;  -- stops double-spending
  if exists (select 1 from rodix.ownership where account_id = acct and asset_id = asset) then
    return rodix.fail('You already own this'); end if;
  if have < cost then return rodix.fail('Not enough coins'); end if;
  update rodix.accounts set balance = balance - cost where id = acct;
  insert into rodix.ownership (account_id, asset_id, price_paid) values (acct, asset, cost);
  return rodix.private_view(acct);
end $$;

create function public.rodix_wear(token text, asset int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare acct bigint := rodix.account_for(token);
begin
  if acct is null then return rodix.fail('Please log in'); end if;
  if not exists (select 1 from rodix.ownership where account_id = acct and asset_id = asset) then
    return rodix.fail('You do not own this'); end if;
  insert into rodix.avatars values (acct, asset) on conflict (account_id) do update set asset_id = excluded.asset_id;
  return rodix.private_view(acct);
end $$;

create function public.rodix_favorite(token text, game int, liked boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare acct bigint := rodix.account_for(token);
begin
  if acct is null then return rodix.fail('Please log in'); end if;
  if game is null or game not between 0 and 9999 then return rodix.fail('Game not found'); end if;
  if liked then insert into rodix.favorites values (acct, game) on conflict do nothing;
  else delete from rodix.favorites where account_id = acct and game_id = game; end if;
  return rodix.private_view(acct);
end $$;

create function public.rodix_daily(token text) returns jsonb     -- 10 coins, +5 per streak day, max 40
language plpgsql security definer set search_path = '' as $$
declare acct bigint := rodix.account_for(token); a rodix.accounts; today date := (now() at time zone 'utc')::date; s int; coins int;
begin
  if acct is null then return rodix.fail('Please log in'); end if;
  select * into a from rodix.accounts where id = acct for update;
  if a.last_claim = today then return rodix.fail('Already claimed today'); end if;
  s := case when a.last_claim = today - 1 then a.streak + 1 else 1 end;
  coins := least(10 + (s - 1) * 5, 40);
  update rodix.accounts set balance = balance + coins, streak = s, last_claim = today where id = acct;
  return rodix.private_view(acct) || jsonb_build_object('coins', coins);
end $$;

-- Only the rodix_* functions are callable, and only by the website's roles.
revoke all on all tables in schema rodix from public, anon, authenticated;
revoke all on all functions in schema rodix from public, anon, authenticated;
do $$ declare f regprocedure; begin
  for f in select oid::regprocedure from pg_proc
           where pronamespace = 'public'::regnamespace and proname like 'rodix\_%' loop
    execute format('revoke all on function %s from public', f);
    execute format('grant execute on function %s to anon, authenticated', f);
  end loop; end $$;
