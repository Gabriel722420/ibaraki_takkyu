import type { Category, DocType } from './types'

// settings 由来の公式文書テキストを段落配列へ分割（純粋関数）。
// 作者が改行（単一/連続いずれも）で区切った単位を1段落とし、空要素を除く。
// 表示側で各段落に字下げ＋段落間マージンを与え、公式文書らしい体裁にする。
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

// カテゴリの自身＋全子孫のIDを集める（純粋関数・親カテゴリ選択時に子記事も含めるため）
export function collectCategoryIds(
  categories: Category[],
  rootId: string,
): string[] {
  const children = new Map<string, string[]>()
  for (const c of categories) {
    if (c.parent_id) {
      const arr = children.get(c.parent_id) ?? []
      arr.push(c.id)
      children.set(c.parent_id, arr)
    }
  }
  const out: string[] = []
  const stack = [rootId]
  while (stack.length) {
    const id = stack.pop()!
    out.push(id)
    for (const ch of children.get(id) ?? []) stack.push(ch)
  }
  return out
}

// 大会詳細の固定表示順：要項→組み合わせ→上位結果→詳細結果→(レガシー)結果→お知らせ。
// 空グループは非描画のため、2026以前は実質「要項/組合せ/結果/連絡」、2027〜は
// 「要項/組み合わせ/上位結果/詳細結果/お知らせ」で出し分く。
export const DOC_ORDER: DocType[] = [
  '要項',
  '組合せ',
  '周知事項',
  '上位結果',
  '詳細結果',
  '結果',
  '連絡',
]

// 表示ラベル（enum値は不変のまま表示名だけ整える）。組合せ→組み合わせ／連絡→お知らせ。
export const DOC_LABEL: Record<DocType, string> = {
  要項: '要項',
  組合せ: '組み合わせ',
  周知事項: '周知事項',
  上位結果: '上位結果',
  詳細結果: '詳細結果',
  結果: '結果',
  連絡: 'お知らせ',
}

// 詳細結果の掲載保持日数。これを過ぎたら公開側で非表示（上位結果・レガシー結果は永続）。
export const RESULT_DETAIL_RETENTION_DAYS = 365

// Storage/外部リンクを持つもの共通の構造的型（GameDocument・Resource 双方が満たす）
type LinkedDoc = {
  title: string
  file_path: string | null
  external_url: string | null
}

// 本文の表示/編集用HTML化（純粋関数・クライアント可）。
// リッチエディタHTMLはそのまま、旧プレーンテキストは改行を <br>/<p> に救済して崩れを防ぐ。
export function toContentHtml(value: string | null | undefined): string {
  const s = (value ?? '').trim()
  if (!s) return ''
  if (/<\/?[a-z][\s\S]*>/i.test(s)) return s // 既にHTMLとみなす
  const esc = s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return esc
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
}

// 大会の状態（年間一覧の自動判定・純粋関数）
export type GameStatus = 'scheduled' | 'awaiting' | 'published'

export function gameStatus(opts: {
  eventDate: string | null
  hasResult: boolean
  today: string // 'YYYY-MM-DD'
}): GameStatus {
  if (opts.hasResult) return 'published' // 結果添付済み
  if (opts.eventDate && opts.eventDate < opts.today) return 'awaiting' // 過去かつ結果未添付
  return 'scheduled' // 予定（未来 or 未定 or 結果未添付）
}

export const GAME_STATUS_LABEL: Record<GameStatus, string> = {
  scheduled: '予定',
  awaiting: '結果待ち',
  published: '結果掲載済み',
}

// images バケットの公開URL解決（クライアント可・純粋関数）
export function resolveImageUrl(path: string | null): string | null {
  if (!path) return null
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/${path}`
}

// Storage(documents) / 外部リンクの URL 解決。
// documents バケットは「自ドメイン経由（/documents/<file_path> → Route Handler）」で配信する。
// これにより ⑥ noindex(X-Robots-Tag) を確実に適用（Supabase 直URLでは noindex が効かないため）。
// external_url（外部リンク・about/policy の public/ 相対パス）は従来どおり verbatim。
export function resolveDocUrl(
  doc: LinkedDoc,
  opts: { download?: boolean } = {},
): string | null {
  if (doc.external_url) return doc.external_url
  if (doc.file_path) {
    const base = `/documents/${doc.file_path}`
    if (opts.download) {
      const ext = doc.file_path.split('.').pop() || 'pdf'
      return `${base}?download=${encodeURIComponent(doc.title)}.${ext}` // DLファイル名=表示名（upstreamへ透過）
    }
    return base
  }
  return null
}
