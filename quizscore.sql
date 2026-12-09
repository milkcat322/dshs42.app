-- ============================================================
-- dshs42.app — 공부 탭 퀴즈 점수 모으기 (커트 예상)
-- 학생이 퀴즈 페이지(chem.html 등)에서 맞은 문항을 표시하고 '내 점수 올리기'를 누르면
-- 계정마다 퀴즈 하나에 한 줄(점수만)을 남깁니다. 다시 올리면 바뀝니다.
-- 문항별 답 · 학번 · 이름은 남기지 않고, 다른 학생에게는 점수별 인원수만 보입니다(quiz_dist).
-- 쓰기는 save_quiz_score() 로만(수강생만), 읽기는 본인 줄만(내 정보 API 용). 여러 번 실행해도 안전합니다.
-- 퀴즈를 더하면 quiz_info() 에 (id, 만점, 들을 과목) 한 줄을 더합니다.
-- myapi.sql 보다 먼저 실행합니다 (api_me_read 가 이 표를 읽음).
-- ============================================================
create table if not exists public.quiz_scores (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  quiz       text not null,
  score      smallint not null check (score >= 0 and score <= 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, quiz)
);

alter table public.quiz_scores enable row level security;
revoke all on public.quiz_scores from anon, authenticated;
grant select on public.quiz_scores to authenticated;

drop policy if exists quiz_scores_own on public.quiz_scores;
create policy quiz_scores_own on public.quiz_scores
  for select to authenticated using (user_id = auth.uid());

-- 퀴즈 id → 만점 · 올릴 수 있는 과목(수강생만)
create or replace function public.quiz_info(p_quiz text, out max_score int, out subjects text[])
language sql immutable as $$
  select v.m, v.s from (values
    ('chem-xyz-1', 20, array['일반화학1', '일반화학2'])
  ) v(q, m, s) where v.q = p_quiz
$$;

create or replace function public.save_quiz_score(p_quiz text, p_score int)
returns void language plpgsql security definer set search_path = public as $$
declare info record;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into info from public.quiz_info(p_quiz);
  if info.max_score is null then raise exception 'unknown quiz'; end if;
  if p_score is null or p_score < 0 or p_score > info.max_score then raise exception 'bad score'; end if;
  if not exists (
    select 1 from public.profiles p join public.enrollments e on e.student_id = p.student_id
    where p.id = auth.uid() and e.subject = any(info.subjects)
  ) then raise exception 'not enrolled'; end if;
  insert into public.quiz_scores (user_id, quiz, score) values (auth.uid(), p_quiz, p_score)
  on conflict (user_id, quiz) do update set score = excluded.score, updated_at = now();
end $$;

-- '최종 점수 반영'을 끄면 내 점수를 뺍니다
create or replace function public.delete_quiz_score(p_quiz text)
returns void language sql security definer set search_path = public as $$
  delete from public.quiz_scores where quiz = p_quiz and user_id = auth.uid()
$$;

-- 점수별 인원수 (counts[i] = i점인 학생 수, 0점부터) · 수강생 수 · 내 점수 — 로그인한 사람만
create or replace function public.quiz_dist(p_quiz text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'n', (select count(*) from public.quiz_scores where quiz = p_quiz),
    'total', (select count(distinct e.student_id) from public.enrollments e, public.quiz_info(p_quiz) i where e.subject = any(i.subjects)),
    'counts', (select coalesce(json_agg(c order by s), '[]'::json) from (
       select s, (select count(*) from public.quiz_scores q where q.quiz = p_quiz and q.score = s) c
       from generate_series(0, coalesce((select max_score from public.quiz_info(p_quiz)), 0)) s) t),
    'mine', (select score from public.quiz_scores where quiz = p_quiz and user_id = auth.uid())
  ) where auth.uid() is not null
$$;

-- 관리자: 이 퀴즈에 반영된 점수 전체(학번 · 이름 · 점수 · 시각)와 수강생 수 — 관리자 사이트 '🧪 퀴즈' 칸 (커트 예상 · 관리)
create or replace function public.admin_quiz_scores(p_quiz text)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return json_build_object(
    'total', (select count(distinct e.student_id) from public.enrollments e, public.quiz_info(p_quiz) i where e.subject = any(i.subjects)),
    'rows', (select coalesce(json_agg(json_build_object('student_id', p.student_id, 'name', p.name, 'score', q.score, 'updated_at', q.updated_at)
               order by q.score, p.student_id), '[]'::json)
             from public.quiz_scores q join public.profiles p on p.id = q.user_id where q.quiz = p_quiz));
end $$;

-- 관리자: 잘못 올라간 점수(시험 삼아 누름 등) 지우기
create or replace function public.admin_delete_quiz_score(p_quiz text, p_student_id int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  delete from public.quiz_scores q using public.profiles p
  where q.user_id = p.id and q.quiz = p_quiz and p.student_id = p_student_id;
end $$;

revoke all on function public.save_quiz_score(text, int) from public, anon;
revoke all on function public.quiz_dist(text) from public, anon;
revoke all on function public.delete_quiz_score(text) from public, anon;
grant execute on function public.save_quiz_score(text, int) to authenticated;
grant execute on function public.quiz_dist(text) to authenticated;
grant execute on function public.delete_quiz_score(text) to authenticated;
revoke all on function public.admin_quiz_scores(text) from public, anon;
revoke all on function public.admin_delete_quiz_score(text, int) from public, anon;
grant execute on function public.admin_quiz_scores(text) to authenticated;
grant execute on function public.admin_delete_quiz_score(text, int) to authenticated;
