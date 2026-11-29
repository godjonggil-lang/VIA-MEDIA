-- 기사별 영문 제목 칸 추가 (KO | EN 전환용)
-- Supabase 대시보드 → SQL Editor → New query 에 붙여넣고 Run. 여러 번 실행해도 안전합니다.

alter table public.post_items add column if not exists en_title text;

create or replace function public.save_post(
  p_post_date date,
  p_items jsonb,
  p_topic text default null,
  p_post_id text default null
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text;
begin
  if jsonb_array_length(p_items) < 1 then
    raise exception 'NO_ITEMS';
  end if;
  if p_post_id is null then
    insert into posts (post_date, topic) values (p_post_date, nullif(trim(p_topic), ''))
    returning id into v_id;
  else
    update posts set post_date = p_post_date, topic = nullif(trim(p_topic), '')
    where id = p_post_id
    returning id into v_id;
    if v_id is null then
      raise exception 'POST_NOT_FOUND';
    end if;
    delete from post_items where post_id = v_id;
  end if;

  insert into post_items (post_id, sort_order, category, title, url, image_url, en_url, en_title)
  select v_id, x.sort_order, x.category, x.title, x.url, nullif(x.image_url, ''), nullif(x.en_url, ''), nullif(trim(x.en_title), '')
  from jsonb_to_recordset(p_items)
    as x(sort_order int, category text, title text, url text, image_url text, en_url text, en_title text);

  return v_id;
end;
$$;

revoke execute on function public.save_post(date, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.save_post(date, jsonb, text, text) to service_role;
