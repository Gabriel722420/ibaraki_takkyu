-- 地区予選ごとの「周知事項・その他連絡事項」をテキストで持たせる列を追加。
-- 要項・組合せ等の資料は game_documents（district_match_id）側。notes はテキスト連絡のみ。
-- 追加のみ・デフォルト null のため既存行・他部会に無影響。
alter table district_matches
  add column if not exists notes text;

comment on column district_matches.notes is '地区予選ごとの周知事項・連絡事項（テキスト）。資料PDFは game_documents 側。';
