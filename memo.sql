-- ============================================================
-- dshs42.app — 일정 탭 아래 자유 메모 (계정마다 한 장, 본인만)
-- rev:      저장할 때마다 1씩 늘어납니다. 화면은 자기가 본 rev 일 때만 저장해, 다른 기기에서 쓴 글을 덮어쓰지 않습니다.
-- saved_by: 저장한 화면의 무작위 표시. 저장은 됐는데 응답만 못 받은 경우를 다른 기기의 글과 구별합니다.
-- 본인 행만 읽고 쓸 수 있습니다 (관리자 계정도 못 봄). 여러 번 실행해도 안전합니다.
-- ============================================================
create table if not exists public.memos (
  user_id  uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  body     text not null default '' check (char_length(body) <= 500000),
  rev      integer not null default 1,
  saved_by text
);

alter table public.memos enable row level security;
revoke all on public.memos from anon, authenticated;
grant select, insert, update, delete on public.memos to authenticated;

drop policy if exists memos_own on public.memos;
create policy memos_own on public.memos
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
