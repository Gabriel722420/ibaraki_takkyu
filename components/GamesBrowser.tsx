'use client'

// 大会一覧のブラウザ（クライアント）。
// ・カテゴリ（部会）で絞り込み（すべて＋各 division）。
// ・カデット/ジュニアを選んだときだけ「地区」絞り込みの枠を表示（議事録: 最初から枠を確保）。
//   地区名・大会データは後日投入のため、現状は枠のみ（非機能・準備中の注記つき）。
// ・年度（fiscal_year）内を「月」でグループ化し、年度の月順（4月→翌3月）に月見出しで区切る。
//   年ズレの原データ誤記があるため、暫定は event_date の「月」基準でグループ化。
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CalendarDays, ChevronRight, FileText, MapPin } from 'lucide-react'
import { GAME_STATUS_LABEL, type GameStatus } from '@/lib/docs'

export type GameRow = {
  id: string
  title: string
  eventDate: string | null
  fiscalYear: number
  divisionName: string | null
  divisionSlug: string | null
  hasDistrict: boolean
  districts: string[] // その県予選が持つ地区予選の地区（地区絞り込み用）
  status: GameStatus
}

// 部会カテゴリ（divisions の sort_order 準拠）。district=true は地区予選の概念があるもの。
// 未投入カテゴリも選択可能にして枠（特に地区枠）を確保する。
const CATEGORIES: { slug: string; name: string; district?: boolean }[] = [
  { slug: 'all', name: 'すべて' },
  { slug: 'ippan', name: '一般' },
  { slug: 'junior', name: 'ジュニア', district: true },
  { slug: 'cadet', name: 'カデット', district: true },
  { slug: 'hopes', name: 'ホープス' },
  { slug: 'ladies', name: 'レディース' },
  { slug: 'large', name: 'ラージ' },
]

// 地区区分（茨城県・5区分）。key は DB の district 値（日本語名）と一致させる。
const DISTRICTS: { key: string; name: string }[] = [
  { key: 'all', name: 'すべて' },
  { key: '中央', name: '中央' },
  { key: '県北', name: '県北' },
  { key: '県南', name: '県南' },
  { key: '県西', name: '県西' },
  { key: '県東', name: '県東' },
]

// 地区名のみ（「すべて」を除く5区分）。一覧カードの地区予選チップ列に使う。
const DISTRICT_NAMES = DISTRICTS.filter((d) => d.key !== 'all').map(
  (d) => d.name,
)

// 年度は 4月→翌3月。月見出しの並び順。
const FY_MONTH_ORDER = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]

export function GamesBrowser({ rows }: { rows: GameRow[] }) {
  const [category, setCategory] = useState('all')
  const [district, setDistrict] = useState('all')

  const activeCat = CATEGORIES.find((c) => c.slug === category)
  const showDistrict = !!activeCat?.district

  // カテゴリ絞り込み＋（地区カテゴリのみ）地区絞り込み。
  // 地区は「その地区の地区予選(district_matches)を持つ県予選」を残す。実データ投入までは0件になり得る。
  const filtered = useMemo(() => {
    let r =
      category === 'all'
        ? rows
        : rows.filter((x) => x.divisionSlug === category)
    if (showDistrict && district !== 'all') {
      r = r.filter((x) => x.districts.includes(district))
    }
    return r
  }, [rows, category, showDistrict, district])

  // 年度（降順）→ 月（年度の月順）でグループ化。
  const years = useMemo(() => {
    const byYear = new Map<number, GameRow[]>()
    for (const r of filtered) {
      const a = byYear.get(r.fiscalYear) ?? []
      a.push(r)
      byYear.set(r.fiscalYear, a)
    }
    return [...byYear.keys()]
      .sort((a, b) => b - a)
      .map((year) => {
        const items = byYear.get(year)!
        const byMonth = new Map<number, GameRow[]>()
        const noDate: GameRow[] = []
        for (const r of items) {
          const m = r.eventDate ? Number(r.eventDate.slice(5, 7)) : null
          if (!m) noDate.push(r)
          else byMonth.set(m, [...(byMonth.get(m) ?? []), r])
        }
        const months = FY_MONTH_ORDER.filter((m) => byMonth.has(m)).map(
          (m) => ({
            month: m,
            items: byMonth
              .get(m)!
              .slice()
              .sort((a, b) =>
                (a.eventDate ?? '').localeCompare(b.eventDate ?? ''),
              ),
          }),
        )
        return { year, months, noDate }
      })
  }, [filtered])

  return (
    <div>
      {/* カテゴリ（部会）絞り込み */}
      <nav aria-label="カテゴリで絞り込み" className="mb-4">
        <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <Chip
              key={c.slug}
              active={category === c.slug}
              onClick={() => {
                setCategory(c.slug)
                setDistrict('all')
              }}
            >
              {c.name}
            </Chip>
          ))}
        </div>
      </nav>

      {/* 地区絞り込み（カデット・ジュニア選択時のみ・現状は枠） */}
      {showDistrict && (
        <section
          aria-label="地区で絞り込み"
          className="mb-6 rounded-lg border border-hairline bg-primary/[0.03] p-3"
        >
          <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-ink-muted">
            <MapPin className="size-4 text-primary" aria-hidden />
            地区で絞り込み
          </div>
          <div className="-mx-3 flex [scrollbar-width:none] gap-2 overflow-x-auto px-3 pb-1 md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden">
            {DISTRICTS.map((d) => (
              <Chip
                key={d.key}
                active={district === d.key}
                onClick={() => setDistrict(d.key)}
                small
              >
                {d.name}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            ※地区予選の詳細（要項・組合せ等）は順次追加予定です。
          </p>
        </section>
      )}

      {/* 年度 → 月 グループ */}
      {years.map((y) => (
        <section key={y.year} className="mb-10">
          <h2 className="mb-4 text-[1.3rem] font-semibold tracking-[-0.01em]">
            {y.year}年度
          </h2>
          {y.months.map((mg) => (
            <div key={mg.month} className="mb-6 last:mb-0">
              <h3 className="mb-2 flex items-baseline gap-2 border-l-4 border-primary pl-3 text-[1.05rem] font-semibold text-primary">
                {mg.month}月
                <span className="text-xs font-normal text-ink-muted">
                  {mg.items.length}件
                </span>
              </h3>
              <GameList rows={mg.items} />
            </div>
          ))}
          {y.noDate.length > 0 && (
            <div className="mb-6">
              <h3 className="mb-2 border-l-4 border-ink-faint pl-3 text-[1.05rem] font-semibold text-ink-muted">
                日程調整中
              </h3>
              <GameList rows={y.noDate} />
            </div>
          )}
        </section>
      ))}

      {filtered.length === 0 && (
        <p className="rounded-xl border border-dashed border-surface-muted bg-card py-10 text-center text-ink-muted">
          {showDistrict && district !== 'all'
            ? 'この地区の地区予選データは順次追加予定です。'
            : showDistrict
              ? 'この部会の大会データは今後投入予定です。'
              : '該当する大会はありません。'}
        </p>
      )}
    </div>
  )
}

function GameList({ rows }: { rows: GameRow[] }) {
  return (
    // 大会ごとに独立カード＋カード間に余白（space-y）。
    // 地区予選ブロックは同一カード内に内包するため、親子は近く・大会間は離れて見える。
    <ul className="space-y-2.5">
      {rows.map((g) => (
        <li
          key={g.id}
          className="overflow-hidden rounded-xl border border-hairline bg-card"
        >
          <Link
            href={`/games/${g.id}`}
            className="group flex flex-col gap-1.5 px-4 py-4 transition-colors hover:bg-primary/5 sm:flex-row sm:items-center sm:gap-4 md:px-5"
          >
            <span className="flex shrink-0 flex-wrap items-center gap-2 sm:w-60">
              <StatusBadge status={g.status} />
              <span className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted">
                <CalendarDays
                  className="size-4 shrink-0 text-ink-faint"
                  aria-hidden
                />
                {g.eventDate ? formatDate(g.eventDate) : '日程調整中'}
              </span>
            </span>
            <span className="min-w-0 flex-1 leading-snug font-medium text-ink group-hover:text-primary">
              {g.divisionName && (
                <span className="mr-2 rounded-full bg-primary/10 px-2.5 py-0.5 align-middle text-sm font-medium text-primary">
                  {g.divisionName}
                </span>
              )}
              {g.title}
            </span>
            {g.status === 'published' ? (
              <span className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
                結果
              </span>
            ) : (
              <ChevronRight
                className="hidden size-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block"
                aria-hidden
              />
            )}
          </Link>
          {/* 地区予選がある大会は、カード下部に目立つストリップで明示＋詳細の地区予選セクションへ導線。
              カード本体の Link とは入れ子にしない（アンカーの二重入れ子回避のため sibling 配置）。 */}
          {g.hasDistrict && <DistrictStrip g={g} />}
        </li>
      ))}
    </ul>
  )
}

// 地区予選を「地区の並び（構造）」で見せるストリップ（基調色 #133e96 系）。
// 5地区を常にチップで列挙し、実データ(district_matches)がある地区＝要項・組合せへのリンク（濃紺）、
// まだ無い地区＝淡色の「準備中」チップ。テキストの長い注記は置かず、形で伝える。
function DistrictStrip({ g }: { g: GameRow }) {
  const have = new Set(g.districts)
  return (
    // 親カード内に内包。薄い紺トーンの帯＋左の #133e96 縦ライン＋インデントで「子要素」に見せる。
    <div className="border-t border-hairline bg-primary/[0.04] pl-3 md:pl-4">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-l-[3px] border-primary py-2.5 pl-3 md:pl-4">
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
          <MapPin className="size-4" aria-hidden />
          地区予選
        </span>
        <span className="flex flex-wrap items-center gap-1.5">
          {DISTRICT_NAMES.map((d) =>
            have.has(d) ? (
              // 実データあり：要項・組合せ（詳細の地区予選セクション）へのリンク
              <Link
                key={d}
                href={`/games/${g.id}#district-matches`}
                className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <FileText className="size-3" aria-hidden />
                {d}
              </Link>
            ) : (
              // まだ無い地区：淡色の準備中チップ（枠として5地区を見せる）
              <span
                key={d}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-surface-muted bg-card px-2.5 py-0.5 text-xs font-medium text-ink-faint"
              >
                {d}
                <span className="text-[0.625rem]">準備中</span>
              </span>
            ),
          )}
        </span>
      </div>
    </div>
  )
}

function Chip({
  active,
  onClick,
  small,
  children,
}: {
  active: boolean
  onClick: () => void
  small?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'inline-flex shrink-0 items-center rounded-full border font-medium transition-colors',
        small ? 'min-h-[36px] px-3.5 text-sm' : 'min-h-[40px] px-4 text-sm',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-surface-muted bg-card text-ink hover:border-primary hover:text-primary',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function StatusBadge({ status }: { status: GameStatus }) {
  const cls =
    status === 'published'
      ? 'bg-primary text-primary-foreground'
      : status === 'awaiting'
        ? 'bg-[#f0f0f0] text-ink-muted'
        : 'border border-primary/40 bg-primary/5 text-primary'
  return (
    <span className={`rounded-full px-2.5 py-0.5 font-medium ${cls}`}>
      {GAME_STATUS_LABEL[status]}
    </span>
  )
}

function formatDate(d: string): string {
  const [y, m, day] = d.split('-')
  return `${y}年${Number(m)}月${Number(day)}日`
}
