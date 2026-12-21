-- games に地区予選の有無フラグを追加（ジュニア・カデット等の地区カテゴリ向け）。
-- 「地区予選あり」の大会に印を付け、地区絞り込み／地区予選ページ導線の対象とする。
-- 地区別の個別データ（どの地区か等）は後日投入。本マイグレーションはフラグのみ。
-- 追加列はデフォルト false のため既存行・他部会に影響しない（追加のみ）。
alter table games
  add column if not exists has_district boolean not null default false;

comment on column games.has_district is '地区予選の有無フラグ。true=地区予選あり（印・地区導線の対象）。地区別の個別データは別途。';
