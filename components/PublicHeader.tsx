'use client'

// 公開ヘッダー（2段構成）。
// ・1段目（BrandBar：ロゴ＋連盟名＋文字サイズ切替）… TOP・下層とも常時表示。
//     TOPでは最上部から sticky 固定（.site 直下に置くことで全ページ丈の親に対して効く）。
// ・2段目（MainNav：グロナビ）…
//     TOP: 最上部では非表示。KV中央カード末尾のセンチネル（<TopCardsSentinel/>）が
//          1段目の下端を抜けた瞬間に、1段目の直下へ fixed でスライドダウン表示。戻れば隠す。
//     下層: 従来どおり静的に常時表示（分岐で素通し）。
// スクロール連打を避けるため IntersectionObserver で監視。1段目は常時固定で動かさない。

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { usePathname } from 'next/navigation'
import { BrandBar } from './BrandBar'
import { MainNav } from './MainNav'

type Size = 'normal' | 'large' | 'xlarge'

type Ctx = {
  revealed: boolean
  setRevealed: (v: boolean) => void
  barHeight: number
  setBarHeight: (v: number) => void
}
const PubCtx = createContext<Ctx | null>(null)
function usePub(): Ctx {
  const c = useContext(PubCtx)
  if (!c)
    throw new Error('PublicHeader parts must be inside PublicHeaderProvider')
  return c
}

// 公開レイアウト全体をくるむ Provider。Header（2段目の表示状態・1段目の実測高）と
// Sentinel（本文側の監視）で状態を共有する。
export function PublicHeaderProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [revealed, setRevealed] = useState(false)
  const [barHeight, setBarHeight] = useState(0)
  return (
    <PubCtx.Provider value={{ revealed, setRevealed, barHeight, setBarHeight }}>
      {children}
    </PubCtx.Provider>
  )
}

export function PublicHeader({ size }: { size: Size }) {
  const isTop = usePathname() === '/'
  const { revealed, barHeight, setBarHeight } = usePub()
  const barRef = useRef<HTMLElement | null>(null)

  // 1段目の実測高（折返し・文字サイズで変わる）を 2段目の top と rootMargin に供給。TOPのみ。
  useEffect(() => {
    if (!isTop) return
    const el = barRef.current
    if (!el) return
    const measure = () => setBarHeight(el.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [isTop, setBarHeight])

  // 下層：従来どおり静的な2段ヘッダー（1段目＋2段目をフロー内に常時表示）。
  if (!isTop) {
    return (
      <header>
        <BrandBar size={size} />
        <MainNav />
      </header>
    )
  }

  // TOP：1段目は .site 直下の sticky（常時固定）、2段目は 1段目直下へ fixed で reveal。
  // 2つを Fragment の直下に置くことで、sticky の親＝.site（全ページ丈）になり確実に効く。
  return (
    <>
      <header ref={barRef} className="sticky top-0 z-50">
        <BrandBar size={size} />
      </header>
      <div
        className="fixed inset-x-0 z-40 transition-[transform,opacity] duration-[220ms] ease-out will-change-transform motion-reduce:transition-none"
        style={{
          top: barHeight,
          transform: revealed ? 'translateY(0)' : 'translateY(-100%)',
          opacity: revealed ? 1 : 0,
        }}
        aria-hidden={!revealed}
        inert={!revealed ? true : undefined}
      >
        <MainNav />
      </div>
    </>
  )
}

// KV中央カード末尾に置く監視用センチネル（高さ0・不可視）。TOPページだけが描画する。
export function TopCardsSentinel() {
  const { setRevealed, barHeight } = usePub()
  const ref = useRef<HTMLDivElement | null>(null)

  // マウント時は最上部（2段目は隠し）から始める。IO 初回で即・正値に補正。
  useEffect(() => {
    setRevealed(false)
  }, [setRevealed])

  const onIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const e = entries[0]
      if (!e) return
      // 中央カード末尾が 1段目の下端（barHeight）より上へ抜けている間だけ 2段目を出す。
      // rootMargin の負マージンで barHeight ぶん手前＝カードが1段目に隠れ始める点で true に。
      setRevealed(!e.isIntersecting && e.boundingClientRect.top < barHeight)
    },
    [setRevealed, barHeight],
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(onIntersect, {
      threshold: 0,
      rootMargin: `-${Math.round(barHeight)}px 0px 0px 0px`,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [onIntersect, barHeight])

  return <div ref={ref} aria-hidden className="h-0 w-full" />
}
