import { listGamesForYearList } from '@/lib/queries'
import { gameStatus } from '@/lib/docs'
import { PilotBanner } from '@/components/PilotBanner'
import { GamesBrowser, type GameRow } from '@/components/GamesBrowser'

export const dynamic = 'force-dynamic'

export default async function GamesPage() {
  const games = await listGamesForYearList()
  const today = new Date().toISOString().slice(0, 10)

  // 状態（予定/結果待ち/結果掲載済み）はサーバーで算出してクライアントへ渡す
  // （gameStatus は純粋関数。日付基点をサーバー側で固定）。
  const rows: GameRow[] = games.map((g) => ({
    id: g.id,
    title: g.title,
    eventDate: g.event_date,
    fiscalYear: g.fiscal_year,
    divisionName: g.division?.name ?? null,
    divisionSlug: g.division?.slug ?? null,
    hasDistrict: g.has_district,
    districts: g.districts,
    status: gameStatus({
      eventDate: g.event_date,
      hasResult: g.hasResult,
      today,
    }),
  }))

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10 lg:px-8">
      <PilotBanner />
      <h1 className="mb-6 border-l-4 border-primary pl-3 text-[1.45rem] font-medium tracking-[-0.02em]">
        大会情報
      </h1>
      <GamesBrowser rows={rows} />
    </main>
  )
}
