import { cookies } from 'next/headers'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteBanners } from '@/components/SiteBanners'
import { PublicHeaderProvider, PublicHeader } from '@/components/PublicHeader'

// 公開サイトの共通レイアウト（2段ヘッダー・文字サイズ切替・フッター）。
// 1段目(ロゴ段)は TOP・下層とも常時表示（TOPは sticky 固定）。
// 2段目(グロナビ)は TOP のみスクロールで出し入れ、下層は従来どおり常時表示。
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // 文字サイズ切替の初期値（公開側UD）。1段目の TextSizeToggle に渡す。
  const size = ((await cookies()).get('textsize')?.value ?? 'normal') as
    'normal' | 'large' | 'xlarge'
  return (
    <PublicHeaderProvider>
      <div className="site flex min-h-screen flex-col">
        <PublicHeader size={size} />
        <div className="flex-1">{children}</div>
        <SiteBanners />
        <SiteFooter />
      </div>
    </PublicHeaderProvider>
  )
}
