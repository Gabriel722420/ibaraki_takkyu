import Link from 'next/link'
import {
  Trophy,
  ClipboardList,
  Building2,
  FolderOpen,
  ChevronRight,
  CalendarDays,
  MapPin,
} from 'lucide-react'
import {
  listTopNews,
  listGameUpdates,
  listUpcomingGames,
  listCategories,
} from '@/lib/queries'
import { gameStatus, GAME_STATUS_LABEL, type GameStatus } from '@/lib/docs'
import type { Announcement, Game, GameUpdate } from '@/lib/types'
import { TopCardsSentinel } from '@/components/PublicHeader'
import { PilotBanner } from '@/components/PilotBanner'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const today = new Date().toISOString().slice(0, 10)
  // ④大会情報更新履歴(30日)・⑤NEWS=連盟の新規お知らせ(wp_post_id null・365日)・今後の大会。
  // 掲載期間フィルタは各クエリ内で retentionCutoff() により動的判定（cron不要）。
  const [updates, news, games, categories] = await Promise.all([
    listGameUpdates(10),
    listTopNews(6),
    listUpcomingGames(6),
    listCategories(),
  ])
  const topCats = categories.filter((c) => !c.parent_id).slice(0, 8)

  const hasGames = games.length > 0
  const hasUpdates = updates.length > 0

  return (
    <main>
      {/* パイロット版の注記（常時表示）。KVの直前＝最上部に目立つ形で置く。 */}
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6 lg:px-8">
        <PilotBanner />
      </div>
      {/* 1. ヒーロー：実写の卓球台・ネット（人物なし / AI生成しない）を #133e96 の
          ブランドウォッシュで敷く。左は濃く＝白文字を保護、右は薄め＝写真を見せる。
          出典: Pexels(Julia Dibrova) / Pexels License・public/hero-table.jpg にセルフホスト。
          ロゴ/写真差し替えは <img> 1箇所。画像が落ちても下の bg-primary で青地を担保。 */}
      <section className="relative isolate overflow-hidden text-white">
        <div aria-hidden className="absolute inset-0 -z-30 bg-primary" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-table.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 -z-20 size-full object-cover object-[70%_30%]"
        />
        {/* ブランドウォッシュ：テキストを撤去したビジュアル専用KV。白文字保護が不要に
            なったため、写真を主役にしつつ #133e96 で全体を薄く統一する均一寄りの敷き。 */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-primary/75 via-primary/50 to-primary/35 md:from-primary/65 md:via-primary/40 md:to-primary/25"
        />
        {/* 下端スクリム：入口カードの重なりを馴染ませる */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-primary/85 to-transparent"
        />
        {/* テキスト無しKV：連盟名/ロゴはヘッダーが担うため画像＋ウォッシュのみで成立。
            スマホは写真を主役化するため高めに確保（従来200pxは入口カードの重なりで潰れていた）。 */}
        <div className="h-[240px] sm:h-[280px] md:h-[320px] lg:h-[360px]" />
      </section>

      {/* 2. 各種情報への入口（主役）。ヒーロー下端に重ねて浮かせる。
          スマホは重なりを浅く(-mt-10)して卓球台写真を十分見せる。sm+は従来どおり(-mt-16)。 */}
      <section className="relative z-10 -mt-10 sm:-mt-16">
        <div className="mx-auto max-w-6xl px-4 md:px-6 lg:px-8">
          {/* スマホは1列の横並びカード（アイコン左＋テキスト右）で文字が窮屈に折返さない。
              sm以上は従来の2列(縦積みアイコンカード)、lgで4列。 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            <EntryCard
              href="/games"
              icon={<Trophy className="size-[22px] sm:size-7" aria-hidden />}
              label="大会情報"
              desc="日程・要項・組合せ・結果"
            />
            <EntryCard
              href="/registration"
              icon={
                <ClipboardList className="size-[22px] sm:size-7" aria-hidden />
              }
              label="登録・資格情報"
              desc="選手登録・各種様式"
            />
            <EntryCard
              href="/about"
              icon={<Building2 className="size-[22px] sm:size-7" aria-hidden />}
              label="連盟情報"
              desc="会長挨拶・役員・規程"
            />
            <EntryCard
              href="/registration"
              icon={
                <FolderOpen className="size-[22px] sm:size-7" aria-hidden />
              }
              label="各種資料"
              desc="申込書・様式などの資料"
            />
          </div>
          {/* KV中央カード末尾のセンチネル。1段目下端を抜けたら 2段目(グロナビ)を
              1段目直下へスライドダウン固定表示（レイアウト非干渉の高さ0）。 */}
          <TopCardsSentinel />
        </div>
      </section>

      {/* 3. 今後の大会：データがある時だけ表示（0件なら畳んで空箱を主役化させない） */}
      {hasGames && (
        <section>
          <div className="mx-auto max-w-6xl px-4 pt-16 pb-2 md:px-6 md:pt-20 lg:px-8">
            <SectionHeading
              href="/games"
              label="今後の大会"
              more="大会情報一覧"
            />
            <ul className="overflow-hidden rounded-xl border border-hairline bg-card">
              {games.map((g) => (
                <li
                  key={g.id}
                  className="border-b border-hairline last:border-b-0"
                >
                  <GameRow game={g} today={today} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 4+5. ④大会情報更新履歴（左）と ⑤お知らせ(NEWS)（右）を md以上で2カラム横並び、
          md未満は1カラムに畳み 更新履歴→NEWS の順で縦積み。中身・フィルタ・件数・出し分けは不変。
          ④は30日以内に更新がある時のみ表示。④が無い時は⑤を単独(全幅)で表示（右カラムが空かない）。 */}
      <section>
        <div
          className={`mx-auto max-w-6xl px-4 pb-10 md:px-6 md:pb-14 lg:px-8 ${
            hasGames ? 'pt-14 md:pt-20' : 'pt-16 md:pt-24'
          }`}
        >
          <div
            className={
              hasUpdates
                ? 'grid gap-10 md:grid-cols-2 md:gap-6 lg:gap-8'
                : undefined
            }
          >
            {/* 左：④ 大会情報更新履歴 */}
            {hasUpdates && (
              <div>
                <SectionHeading
                  href="/games"
                  label="大会情報更新履歴"
                  more="大会情報一覧"
                />
                <ul className="overflow-hidden rounded-xl border border-hairline bg-card">
                  {updates.map((u) => (
                    <li
                      key={u.id}
                      className="border-b border-hairline last:border-b-0"
                    >
                      <GameUpdateRow u={u} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 右：⑤ お知らせ(NEWS＝連盟の新規お知らせのみ・掲載365日)。②の1列リストUIを流用。
                移行2049件は wp_post_id を持つため混ざらない。カテゴリチップは全お知らせ閲覧への導線。 */}
            <div>
              <SectionHeading
                href="/news"
                label="お知らせ"
                more="おしらせ一覧"
              />

              {/* カテゴリ導線：Airbnb型の横スクロール1行ストリップ（平板な折返しを避ける） */}
              {topCats.length > 0 && (
                <nav
                  aria-label="おしらせのカテゴリ"
                  className="-mx-4 mb-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
                >
                  <CatChip href="/news" label="すべて" accent />
                  {topCats.map((c) => (
                    <CatChip
                      key={c.id}
                      href={`/news?category=${encodeURIComponent(c.slug)}`}
                      label={c.name}
                    />
                  ))}
                </nav>
              )}

              {news.length > 0 ? (
                <ul className="overflow-hidden rounded-xl border border-hairline bg-card">
                  {news.map((a) => (
                    <li
                      key={a.id}
                      className="border-b border-hairline last:border-b-0"
                    >
                      <NewsRow a={a} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyCard>現在、お知らせはありません。</EmptyCard>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

// ── セクション見出し（ラベル＋一覧への導線） ──
function SectionHeading({
  href,
  label,
  more,
}: {
  href: string
  label: string
  more: string
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-2">
      <h2 className="border-l-4 border-primary pl-3 text-[1.3rem] font-semibold tracking-[-0.01em]">
        {label}
      </h2>
      <Link
        href={href}
        className="group inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {more}
        <ChevronRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    </div>
  )
}

// ── 今後の大会：1行1大会（全幅・日付(曜)／大会名／会場を横に展開） ──
function GameRow({ game: g, today }: { game: Game; today: string }) {
  const status = gameStatus({
    eventDate: g.event_date,
    hasResult: false, // 今後の大会＝未開催前提。状態は「予定」を基本表示。
    today,
  })
  return (
    <Link
      href={`/games/${g.id}`}
      className="group flex flex-col gap-1.5 px-4 py-4 transition-colors hover:bg-primary/5 sm:flex-row sm:items-center sm:gap-4"
    >
      {/* 日付（曜日付き）＋状態バッジ */}
      <span className="flex shrink-0 items-center gap-2 sm:w-52">
        <StatusBadge status={status} />
        <span className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted">
          <CalendarDays
            className="size-4 shrink-0 text-ink-faint"
            aria-hidden
          />
          {formatGameDate(g.event_date)}
        </span>
      </span>
      {/* 大会名（部門バッジを前置） */}
      <span className="min-w-0 flex-1 leading-snug font-medium">
        {g.division?.name && (
          <span className="mr-2 rounded-full bg-primary/10 px-2.5 py-0.5 align-middle text-sm font-medium text-primary">
            {g.division.name}
          </span>
        )}
        {g.title}
      </span>
      {/* 会場 */}
      {g.venue && (
        <span className="inline-flex items-center gap-1 text-sm text-ink-muted sm:w-52 sm:justify-end">
          <MapPin className="size-4 shrink-0 text-ink-faint" aria-hidden />
          {g.venue}
        </span>
      )}
      <ChevronRight
        className="hidden size-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block"
        aria-hidden
      />
    </Link>
  )
}

// ── おしらせ：1行1件の縦積みリスト（日付・カテゴリチップ・タイトル）。
//    スマホ=メタ上／タイトル下、sm+=メタ左／タイトル右の横並び。GameRow と同系の列構成。 ──
function NewsRow({ a }: { a: Announcement }) {
  return (
    <Link
      href={`/news/${a.wp_post_id ?? a.id}`}
      className="group flex flex-col gap-1.5 px-4 py-4 transition-colors hover:bg-primary/[0.03] active:bg-primary/5 lg:flex-row lg:items-center lg:gap-4"
    >
      {/* メタ：重要／日付／カテゴリ。lg+ は幅を固定してタイトル開始位置を揃える
          （2カラム時は md〜lg で列が狭いためメタ上/タイトル下の縦積み、lg以上で横並び）。 */}
      <span className="flex shrink-0 flex-wrap items-center gap-2 text-sm text-ink-muted lg:w-56">
        {a.is_pinned && (
          <span className="rounded-full bg-primary px-2.5 py-0.5 font-medium text-primary-foreground">
            重要
          </span>
        )}
        <span>{formatNewsDate(a.published_at)}</span>
        {a.category?.name && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            {a.category.name}
          </span>
        )}
      </span>
      {/* タイトル：狭幅は2行まで、lg+は1行省略で行を揃える */}
      <span className="line-clamp-2 min-w-0 flex-1 leading-snug font-medium text-ink group-hover:text-primary lg:line-clamp-1">
        {a.title}
      </span>
      <ChevronRight
        className="hidden size-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary lg:block"
        aria-hidden
      />
    </Link>
  )
}

// ── ④ 大会情報更新履歴：1行＝日付｜部門チップ｜更新メッセージ。
//    紐づく大会があれば /games/[id] へリンク、無ければ非リンクの行。NewsRow と同系の列構成。 ──
function GameUpdateRow({ u }: { u: GameUpdate }) {
  const rowClass =
    'group flex flex-col gap-1.5 px-4 py-4 lg:flex-row lg:items-center lg:gap-4'
  const inner = (
    <>
      {/* メタ：日付＋部門チップ。lg+ は幅固定で本文開始位置を揃える（2カラムは lg未満で縦積み）。 */}
      <span className="flex shrink-0 flex-wrap items-center gap-2 text-sm text-ink-muted lg:w-48">
        <span>{formatNewsDate(u.posted_at)}</span>
        {u.division?.name && (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
            {u.division.name}
          </span>
        )}
      </span>
      {/* 更新メッセージ：狭幅は2行まで、lg+1行省略 */}
      <span className="line-clamp-2 min-w-0 flex-1 leading-snug font-medium text-ink group-hover:text-primary lg:line-clamp-1">
        {u.body}
      </span>
      {u.game_id && (
        <ChevronRight
          className="hidden size-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary lg:block"
          aria-hidden
        />
      )}
    </>
  )
  return u.game_id ? (
    <Link
      href={`/games/${u.game_id}`}
      className={`${rowClass} transition-colors hover:bg-primary/[0.03] active:bg-primary/5`}
    >
      {inner}
    </Link>
  ) : (
    <div className={rowClass}>{inner}</div>
  )
}

// ── カテゴリ絞り込みチップ（pill・mono+accent）。accent=入口の「すべて」を強調 ──
function CatChip({
  href,
  label,
  accent,
}: {
  href: string
  label: string
  accent?: boolean
}) {
  return (
    <Link
      href={href}
      className={[
        'inline-flex min-h-[38px] shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors',
        accent
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-surface-muted bg-card text-ink hover:border-primary hover:text-primary',
      ].join(' ')}
    >
      {label}
    </Link>
  )
}

// ── 各種情報：アイコン付き入口カード（主役）。影でなく hairline＋値差＋ホバーtint ──
function EntryCard({
  href,
  icon,
  label,
  desc,
}: {
  href: string
  icon: React.ReactNode
  label: string
  desc: string
}) {
  return (
    <Link
      href={href}
      /* スマホ=横並び(アイコン左/テキスト右)で全幅を使い文字を1行に収める（xlargeでも折返さない）。
         sm以上=従来の縦積みアイコンカード。hover 背景は不透明（半透明だとヒーローの青が透ける破綻）。 */
      className="group relative flex items-center gap-3.5 rounded-xl border border-hairline bg-card p-4 transition-colors hover:border-primary/40 hover:bg-[#eef3fc] sm:flex-col sm:items-start sm:gap-3 md:p-5"
    >
      {/* アイコンタイル：スマホは左／sm+は上。スマホは固定px(44)でサイズ切替に連動させず
          テキスト幅を確保（rem連動で肥大するとラベルが折返す）。sm+は従来どおり rem。 */}
      <span className="inline-grid size-[44px] shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white sm:size-12">
        {icon}
      </span>
      {/* テキスト：スマホは右に伸びて1行で収まる。min-w-0 で省略可（桁溢れ防止） */}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-none sm:gap-1">
        <span className="text-[1.05rem] leading-snug font-semibold md:text-lg">
          {label}
        </span>
        {/* 単語の途中で改行させない（CJKは break-keep で ・ 等の区切りでのみ折返す）。
            xlargeで2行になっても「結果」等を割らない。 */}
        <span className="text-sm leading-snug break-keep text-ink-muted">
          {desc}
        </span>
      </span>
      {/* 方向キュー：スマホは非表示（カード全体がタップ可。横幅はラベルに全振り）。
          sm+は従来どおり右上absolute（縦積み時にラベルへ干渉しない）。 */}
      <ChevronRight
        className="hidden shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:absolute sm:top-4 sm:right-4 sm:block sm:size-5 md:top-5 md:right-5"
        aria-hidden
      />
    </Link>
  )
}

// 0件時の控えめな表示。公開前は空になりがちなので、大きな空箱でなく小さなミュートの1行で自然に。
function EmptyCard({ children }: { children: React.ReactNode }) {
  return <p className="px-1 py-3 text-sm text-ink-muted">{children}</p>
}

// 状態は mono+accent の濃淡で表現（他の色相を足さない・DESIGN.md StatusBadge）
function StatusBadge({ status }: { status: GameStatus }) {
  const cls =
    status === 'published'
      ? 'bg-primary text-primary-foreground'
      : status === 'awaiting'
        ? 'bg-[#f0f0f0] text-ink-muted'
        : 'border border-primary/40 bg-primary/5 text-primary'
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium ${cls}`}
    >
      {GAME_STATUS_LABEL[status]}
    </span>
  )
}

const WEEKDAY = ['日', '月', '火', '水', '木', '金', '土']

// 大会日付：M月D日(曜)。データモデルに終了日カラムが無いため単一日表記。
function formatGameDate(d: string | null): string {
  if (!d) return '日程調整中'
  const [y, m, day] = d.slice(0, 10).split('-').map(Number)
  const wd = WEEKDAY[new Date(y, m - 1, day).getDay()]
  return `${m}月${day}日(${wd})`
}

// おしらせ日付：YYYY年M月D日（従来表記を踏襲）。
function formatNewsDate(d: string): string {
  const [y, m, day] = d.slice(0, 10).split('-')
  return `${y}年${Number(m)}月${Number(day)}日`
}
