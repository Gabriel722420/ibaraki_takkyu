import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import {
  TopNavRevealProvider,
  TopNavRevealShell,
} from '@/components/TopNavReveal'

// 公開サイトの共通レイアウト（青帯ヘッダー・グロナビ・文字サイズ切替・フッター）。
// 従来のルートlayoutの「顔」をこのグループに移設（URLは不変）。
// TOPのみ、上部ナビをスクロールで出し入れする（TopNavRevealShell が / で fixed 制御、
// 下層は素通し＝従来どおり常時表示）。KV等の見た目は不変＝挙動の追加のみ。
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TopNavRevealProvider>
      <div className="site flex min-h-screen flex-col">
        {/* キーボード利用者向けスキップリンク：最上部で上部ナビが隠れていても本文へ即到達。
            通常は視覚的に隠し、フォーカス時のみ表示（sr-only → focus:not-sr-only）。 */}
        <a
          href="#main"
          className="sr-only rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          本文へスキップ
        </a>
        <TopNavRevealShell>
          <SiteHeader />
        </TopNavRevealShell>
        {/* スキップ先。各ページが内側に自前の <main> を持つため、ここは landmark を重ねない
            よう素の div（id/tabIndex はスキップリンクのフォーカス移動先としてのみ用いる）。 */}
        <div id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </div>
        <SiteFooter />
      </div>
    </TopNavRevealProvider>
  )
}
