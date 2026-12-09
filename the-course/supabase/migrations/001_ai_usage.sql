-- Usage counters for AI cost control. Only the Edge Function (service role) writes.
create table if not exists public.ai_usage(user_id uuid not null,day date not null default current_date,calls int not null default 0,primary key(user_id,day));
alter table public.ai_usage enable row level security;
create policy "visitors read own usage" on public.ai_usage for select to authenticated using (auth.uid()=user_id);
create or replace function public.bump_usage(uid uuid,cap int) returns boolean language plpgsql security definer set search_path=public as $$
declare c int; begin
 insert into ai_usage(user_id,day,calls) values(uid,current_date,1) on conflict(user_id,day) do update set calls=ai_usage.calls+1 returning calls into c;
 return c<=cap; end $$;
revoke all on function public.bump_usage(uuid,int) from public,anon,authenticated;
grant execute on function public.bump_usage(uuid,int) to service_role;
