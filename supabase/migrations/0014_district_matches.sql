-- ジュニア・カデットの地区予選（県予選ごとに 0〜5 件）。
-- 親＝games（has_district=true の県予選）。各地区に要項・組合せ等の資料（game_documents）がぶら下がる。
-- 地区区分は 中央/県北/県南/県西/県東 の5区分（text＋CHECK）。地区別の個別データは順次投入。
create table district_matches (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games(id) on delete cascade,
  district text not null check (district in ('中央', '県北', '県南', '県西', '県東')),
  event_date date, -- 地区ごとに日程が異なる場合に使用（任意）
  venue text, -- 地区ごとの会場（任意）
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on district_matches (game_id);
-- 1つの県予選に同一地区は1行まで
create unique index on district_matches (game_id, district);

-- updated_at 自動更新（0001 で定義済みの set_updated_at() を流用）
create trigger set_district_matches_updated_at
  before update on district_matches
  for each row execute function set_updated_at();

-- RLS: 公開は「親の県予選が公開（is_published）」のときのみ読める。書込は authenticated のみ。
alter table district_matches enable row level security;
create policy pub_read_dmatch on district_matches for select using (
  exists (
    select 1 from games g
    where g.id = district_matches.game_id and g.is_published
  )
);
create policy auth_all_dmatch on district_matches
  for all to authenticated using (true) with check (true);
