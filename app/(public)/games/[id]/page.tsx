import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, Download, FileText, MapPin } from 'lucide-react'
import { getGame } from '@/lib/queries'
import { resolveDocUrl, toContentHtml, DOC_ORDER, DOC_LABEL } from '@/lib/docs'
import { sanitizeHtml } from '@/lib/sanitize'
import type { GameDocument } from '@/lib/types'

export const revalidate = 300

// 周知事項は「①PDF資料（doc_type=周知事項）＋②記事本文テキスト（notes）」の2系統。
// 他の資料（要項/組合せ/結果 等）と分けて、周知事項ブロックに本文→PDFの順でまとめる。
function splitNotice(docs: GameDocument[]) {
  return {
    others: docs.filter((d) => d.doc_type !== '周知事項'),
    noticePdfs: docs.filter((d) => d.doc_type === '周知事項'),
  }
}

export default async function GameDetail({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { game, documents, districtMatches } = await getGame(id)
  if (!game) notFound()

  const county = splitNotice(documents)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-10">
      <article className="rounded-xl border border-hairline bg-card p-5 md:p-8">
        <div className="mb-3 flex items-center gap-2 text-sm text-ink-muted">
          {game.division?.name && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary">
              {game.division.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-4 text-ink-faint" aria-hidden />
            {game.event_date ? formatDate(game.event_date) : '日程調整中'}
          </span>
        </div>
        <h1 className="mb-3 text-[1.45rem] leading-snug font-semibold tracking-[-0.02em] md:text-[1.6rem]">
          {game.title}
        </h1>
        {game.venue && (
          <p className="mb-4 text-ink-muted">会場：{game.venue}</p>
        )}
        {game.summary && (
          <div
            className="richtext text-ink"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(toContentHtml(game.summary)),
            }}
          />
        )}

        {/* 県大会（親）レベル：要項・組合せ・結果 等＋周知事項（本文＋PDF） */}
        <DocGroups documents={county.others} />
        <NoticeBlock text={game.notes} pdfs={county.noticePdfs} />

        {/* 地区予選セクション（ジュニア・カデットの県予選のみ。地区ごとに要項・組合せ＋周知事項）。
            一覧カードの「地区予選を見る」からアンカー遷移する先（#district-matches）。 */}
        {districtMatches.length > 0 && (
          <section
            id="district-matches"
            className="mt-6 scroll-mt-4 border-t border-hairline pt-6"
          >
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <MapPin className="size-5 text-primary" aria-hidden />
              地区予選
            </h2>
            <div className="space-y-4">
              {districtMatches.map((dm) => {
                const d = splitNotice(dm.documents)
                const empty =
                  d.others.length === 0 &&
                  d.noticePdfs.length === 0 &&
                  !dm.notes
                return (
                  <div
                    key={dm.id}
                    className="rounded-xl border border-hairline bg-primary/[0.02] p-4"
                  >
                    <h3 className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                        {dm.district}
                      </span>
                      {dm.event_date && (
                        <span className="inline-flex items-center gap-1 text-sm text-ink-muted">
                          <CalendarDays
                            className="size-4 text-ink-faint"
                            aria-hidden
                          />
                          {formatDate(dm.event_date)}
                        </span>
                      )}
                      {dm.venue && (
                        <span className="text-sm text-ink-muted">
                          {dm.venue}
                        </span>
                      )}
                    </h3>
                    {empty ? (
                      <p className="text-sm text-ink-muted">
                        要項・組合せは準備中です。
                      </p>
                    ) : (
                      <>
                        <DocGroups documents={d.others} nested />
                        <NoticeBlock
                          text={dm.notes}
                          pdfs={d.noticePdfs}
                          nested
                        />
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </article>
      <div className="mt-6">
        <Link
          href="/games"
          className="inline-flex items-center font-medium text-primary underline-offset-4 hover:underline"
        >
          ← 大会情報一覧へ
        </Link>
      </div>
    </main>
  )
}

// 周知事項ブロック：①本文テキスト（notes・改行保持）→ ②PDF資料、の順。
// どちらも無ければ描画しない（空ブロックを出さない）。県大会・地区予選で共用。
function NoticeBlock({
  text,
  pdfs,
  nested = false,
}: {
  text: string | null
  pdfs: GameDocument[]
  nested?: boolean
}) {
  if (!text && pdfs.length === 0) return null
  return (
    <section
      className={
        nested ? 'mt-3 first:mt-0' : 'mt-6 border-t border-hairline pt-6'
      }
    >
      <h3
        className={
          nested
            ? 'mb-2 text-sm font-semibold text-ink-muted'
            : 'mb-3 text-lg font-semibold'
        }
      >
        周知事項
      </h3>
      {text && (
        <div
          className={`${nested ? 'mb-2' : 'mb-3'} rounded-lg border border-hairline bg-card p-3`}
        >
          <p className="text-sm whitespace-pre-line text-ink-muted">{text}</p>
        </div>
      )}
      {pdfs.length > 0 && (
        <ul className="space-y-2">
          {pdfs.map((doc) => (
            <DocLink key={doc.id} doc={doc} />
          ))}
        </ul>
      )}
    </section>
  )
}

// 資料を doc_type（DOC_ORDER）ごとにグループ表示（周知事項は NoticeBlock 側で扱うため呼び出し側で除外）。
// nested=地区予選カード内（見出しを一段小さく・区切り線を省く）。
function DocGroups({
  documents,
  nested = false,
}: {
  documents: GameDocument[]
  nested?: boolean
}) {
  return (
    <>
      {DOC_ORDER.map((type) => {
        const group = documents.filter((d) => d.doc_type === type)
        if (group.length === 0) return null
        return (
          <section
            key={type}
            className={
              nested ? 'mt-3 first:mt-0' : 'mt-6 border-t border-hairline pt-6'
            }
          >
            <h3
              className={
                nested
                  ? 'mb-2 text-sm font-semibold text-ink-muted'
                  : 'mb-3 text-lg font-semibold'
              }
            >
              {DOC_LABEL[type]}
            </h3>
            <ul className="space-y-2">
              {group.map((doc) => (
                <DocLink key={doc.id} doc={doc} />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

// 資料1件のDLボタン（要項・組合せ・周知事項PDF 共通）。
function DocLink({ doc }: { doc: GameDocument }) {
  const url = resolveDocUrl(doc)
  if (!url) return null
  return (
    <li>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex min-h-[3.25rem] items-center gap-3 rounded-xl border border-hairline bg-card px-4 py-3 font-semibold text-ink transition-colors hover:border-primary/40 hover:bg-[#eef3fc] active:bg-primary/5"
      >
        <FileText className="size-6 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0 flex-1 group-hover:text-primary">
          {doc.title}
        </span>
        <Download
          className="size-[1.15rem] shrink-0 text-ink-faint transition-colors group-hover:text-primary"
          aria-hidden
        />
      </a>
    </li>
  )
}

function formatDate(d: string): string {
  const [y, m, day] = d.split('-')
  return `${y}年${Number(m)}月${Number(day)}日`
}
