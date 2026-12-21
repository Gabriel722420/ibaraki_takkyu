-- game_documents に地区予選の資料をぶら下げる FK を追加。
-- district_match_id = null … 県予選直下の資料（従来どおり）
-- district_match_id = 値あり … その地区予選の資料
-- doc_type enum は変更なし（要項/組合せ/上位結果/詳細結果/結果/連絡 を流用）。
alter table game_documents
  add column if not exists district_match_id uuid
    references district_matches(id) on delete cascade;
create index on game_documents (district_match_id);

-- 整合: district_match_id があるとき、その district_matches.game_id が
-- game_documents.game_id と一致していること（親県予選の取り違えを防ぐ）。
-- 他表参照のため CHECK ではなくトリガで担保する。
create or replace function check_doc_district_match()
returns trigger as $$
begin
  if new.district_match_id is not null then
    if not exists (
      select 1 from district_matches dm
      where dm.id = new.district_match_id
        and dm.game_id = new.game_id
    ) then
      raise exception
        'district_match_id % does not belong to game_id %',
        new.district_match_id, new.game_id;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_check_doc_district_match
  before insert or update on game_documents
  for each row execute function check_doc_district_match();
