# 地区予選（district_matches）設計 — 決定版

ジュニア・カデットの県予選には、県予選ごとに複数の地区予選があり、各地区予選に
「要項・組合せ」（将来は結果も）が付く。他カテゴリは地区予選なし（県予選直下に資料）。

## 確定事項（Q1〜4）

- **地区区分**：中央 / 県北 / 県南 / 県西 / 県東 の5区分（text＋CHECK）。
- **件数**：県予選ごとに可変（0〜5件）。存在する地区分だけ行を作る（全地区固定にしない）。
- **資料**：まず要項・組合せの2点で開始。結果は後日（doc_type 流用でスキーマ変更不要）。
- **日程/会場**：地区予選に event_date・venue を nullable で保持（地区ごとに異なる場合に使用）。

## データモデル

- 親：`games`（県予選）。`has_district=true` の行が地区予選を持つ。
- 子：`district_matches`（migration 0014）
  - `id` / `game_id`(FK→games, NOT NULL, on delete cascade)
  - `district`(text, CHECK 5区分) / `event_date`(nullable) / `venue`(nullable)
  - `sort_order` / `created_at` / `updated_at`
  - index：`(game_id)`、unique `(game_id, district)`（1県予選×1地区=1行）
- 資料：`game_documents` に `district_match_id`(nullable FK→district_matches, cascade) 追加（0015）
  - `district_match_id = null` … 県予選直下の資料（従来どおり）
  - `district_match_id = 値` … その地区予選の資料
  - 資料は**常に** `game_id`＝親県予選を持つ（親からも子からも引ける）。
  - 整合：`district_match_id` があるとき `district_matches.game_id = game_documents.game_id`
    をトリガ `check_doc_district_match()` で担保（他表参照のため CHECK 不可）。
  - `doc_type` enum は変更なし（要項/組合せ/上位結果/詳細結果/結果/連絡 を流用）。

## RLS

- `district_matches`：公開読取は「親県予選が公開（`games.is_published`）」のときのみ（subquery policy）。
  書込は authenticated のみ。
- `game_documents`：従来どおり（自身の `is_published`）。地区予選の資料も同様。

## クエリ（lib/queries.ts）

- `getGame(id)`：games＋`game_documents`（game_id 全件）＋`district_matches` を取得。
  資料を `district_match_id` で仕分け → `documents`(県予選直下) と
  `districtMatches[].documents`(地区ごと) を返す。詳細結果の365日非表示は従来どおり。
- `listGamesForYearList()`：`district_matches(district)` を同梱し、各 game に
  `districts: string[]`（地区予選のある地区一覧）を付与（地区絞り込み用）。

## UI

- 一覧 `/games`（GamesBrowser）
  - カテゴリ（部会）絞り込み：すべて＋一般/ジュニア/カデット/ホープス/レディース/ラージ。
  - `has_district` の大会に「地区予選」バッジ（印）。
  - 地区絞り込み：カデット/ジュニア選択時のみ表示。選択地区の `district_matches` を持つ
    県予選に絞る（`GameRow.districts.includes(district)`）。実データ投入まで0件になり得る。
- 詳細 `/games/[id]`
  - 県予選直下の資料（`DocGroups`）。
  - 地区予選セクション：`district_matches` を地区カードで列挙 → 各地区の要項・組合せ
    （`DocGroups` 再利用）。資料ゼロの地区は「準備中」。

## 運用・段取り

- migration 適用（`supabase db push`）は住吉承認の上で実行（0014→0015）。
- 今回は「構造＋UI＋空の受け皿」まで。地区予選の実データ（県予選×地区×要項/組合せPDF）は後日。
- カデットの大会データはジュニア同形式で届き次第投入。
- 投入手順：
  1. 県予選（`has_district=true`）は投入済み/今後投入。
  2. 各県予選に `district_matches` 行（存在する地区分）を作成。
  3. 各地区の資料を `game_documents`（`game_id`=親, `district_match_id`=地区）で追加。

## 今後

- 地区予選の結果（上位結果/詳細結果）は同じ仕組みで追加可（スキーマ変更不要）。
- 「地区予選バッジ→地区予選セクションへのアンカー/地区予選ページ」の導線強化は実データ投入後に検討。
