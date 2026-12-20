import Link from 'next/link'
import { TextSizeToggle } from './TextSizeToggle'
import { BrandLogoMark } from './BrandLogoMark'

type Size = 'normal' | 'large' | 'xlarge'

// ヘッダー1段目（濃紺バー）：正式ロゴのシンボル＋連盟名＋文字サイズ切替。
// SiteHeader から抽出し、下層の静的ヘッダーと TOP の常時固定ヘッダーで共用（同一マークアップ）。
export function BrandBar({ size }: { size: Size }) {
  return (
    // 影でなく色の値差＋ hairline で区切る（DESIGN.md: 分離は影でなく値差）
    <div className="bg-primary text-primary-foreground">
      {/* ロゴ左／文字サイズ切替右の両端配置（justify-between）。両者とも shrink-0 で、
          ロゴ(連盟名)も切替も絶対に欠けさせない＝重なり・truncateを起こさない。
          連盟名は固定pxでサイズ切替に連動させない（ヘッダーは chrome・切替ボタンも固定px）。 */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-x-3 px-4 py-3 md:gap-x-4 md:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 md:gap-3">
          {/* 正式ロゴのシンボル（茨城県シルエット＋選手）を白抜きで紺帯に直接置く。
              インラインSVG(BrandLogoMark)でベクターDOM描画＝全解像度シャープ。 */}
          <BrandLogoMark className="h-11 w-auto shrink-0 md:h-12" />
          <span className="flex flex-col leading-tight">
            <span className="text-[11px] text-white/80 md:text-xs">
              一般社団法人
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.01em] md:text-lg">
              茨城県卓球連盟
            </span>
          </span>
        </Link>
        {/* 切替ボタン群を白地カードに載せて青帯上でも視認性を確保。shrink-0 で縮めない。 */}
        <div className="shrink-0 rounded-lg bg-white px-[7px] py-1">
          <TextSizeToggle initial={size} />
        </div>
      </div>
    </div>
  )
}
