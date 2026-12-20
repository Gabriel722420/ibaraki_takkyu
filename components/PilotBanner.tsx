// パイロット版の注記バナー（常時表示・閉じない）。大会情報カレンダーの「見え方」確認用の
// 暫定公開であることを明示する。配色は基調色 #133e96 系（border/badge=primary、地=淡い紺 #eef3fc）。
// 公開側トークンのみ使用。
export function PilotBanner() {
  return (
    <aside
      role="note"
      aria-label="パイロット版のお知らせ"
      className="mb-6 rounded-xl border-2 border-primary bg-[#eef3fc] p-4 md:mb-8 md:p-5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
        <span className="inline-flex shrink-0 items-center self-start rounded-full bg-primary px-3 py-1 text-sm font-bold tracking-wide text-primary-foreground">
          パイロット版
        </span>
        <div className="leading-relaxed text-ink">
          <p className="font-semibold text-primary">
            本サイトは、大会情報カレンダーの「表示・見え方」を確認いただくためのパイロット版です。
          </p>
          <p className="mt-1 text-[0.95rem] text-ink-muted">
            現在表示中の大会（2026年度分）は、カレンダーのレイアウト確認を目的としたサンプルで、各大会の詳細情報は掲載していません。
            本番（2027年度）では、カレンダー上の各大会に、要項・組合せ・結果などの詳細が紐づいて表示される予定です。
          </p>
        </div>
      </div>
    </aside>
  )
}
