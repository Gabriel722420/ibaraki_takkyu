import Image from 'next/image'

// フッター直前（グローバルナビの手前）に掲出する外部団体バナー。
// 現行サイト（takkyu.ibaraki.jp）のニュース一覧下・フッター上と同位置。
// 将来の他団体バナー追加を見越し、配列駆動で中央寄せ・上下余白付きに並べる。
type Banner = {
  href: string
  src: string
  alt: string
  width: number
  height: number
}

const BANNERS: Banner[] = [
  {
    href: 'https://www.jtta.or.jp/',
    src: '/banners/bnr_jtta.png',
    alt: '日本卓球協会',
    width: 448,
    height: 140,
  },
]

export function SiteBanners() {
  if (BANNERS.length === 0) return null

  return (
    <section
      aria-label="関連団体"
      className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-6 px-4 py-8 md:px-6 md:py-10 lg:px-8"
    >
      {BANNERS.map((b) => (
        <a
          key={b.href}
          href={b.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block transition-opacity hover:opacity-80"
        >
          <Image
            src={b.src}
            alt={b.alt}
            width={b.width}
            height={b.height}
            className="h-auto w-full max-w-[224px]"
          />
        </a>
      ))}
    </section>
  )
}
