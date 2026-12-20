import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { HeaderSticky } from '@/components/HeaderSticky'

// 公開サイトの共通レイアウト（青帯ヘッダー・グロナビ・文字サイズ切替・フッター）。
// 従来のルートlayoutの「顔」をこのグループに移設（URLは不変）。
// TOPはヘッダーを最上部から常時固定（HeaderSticky が / で sticky 化）。
// 下層は素通し＝従来どおりの静的フロー。SiteHeader は全ページ共通で不変。
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="site flex min-h-screen flex-col">
      <HeaderSticky>
        <SiteHeader />
      </HeaderSticky>
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  )
}
