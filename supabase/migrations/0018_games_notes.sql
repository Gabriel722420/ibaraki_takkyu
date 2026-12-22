-- 県大会（親）レベルの周知事項「記事本文テキスト」を games に持たせる列を追加。
-- 地区予選レベルは district_matches.notes（0016）で対応済み。両レベルで同じ2系統
-- （①PDF=game_documents doc_type=周知事項 ／ ②本文テキスト=notes）を扱えるようにする。
-- 追加のみ・デフォルト null のため既存行・他部会に無影響。
alter table games
  add column if not exists notes text;

comment on column games.notes is '県大会レベルの周知事項の記事本文テキスト。周知事項PDFは game_documents(doc_type=周知事項, district_match_id=null)。';
