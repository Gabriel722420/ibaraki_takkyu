'use client'

// TOPだけの「上部グローバルナビをスクロールで出し入れ」する挙動ラッパ。
// ・KV（ヒーロー）と中央の入口カードが見えている最上部では、上部ナビ（SiteHeader）を隠す。
// ・中央メニュー末尾のセンチネル（<TopNavSentinel/>）が viewport 上端を抜けた瞬間に、
//   上部ナビを position:fixed で上からスライドダウン固定表示。戻れば隠す。
// ・空白フレームを作らないため、センチネルの消失点より「ヘッダー高さ1枚ぶん手前」で出し始める
//   （rootMargin の負マージン）。これで中央メニューの退出とナビの進入が必ず重なる。
// ・下層ページ（/以外）は一切変更しない＝従来どおり常時フロー表示（分岐で素通し）。
// IntersectionObserver を使い scroll 連打を避ける（軽量・カクつき防止）。

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { usePathname } from 'next/navigation'

type RevealCtx = {
  revealed: boolean
  setRevealed: (v: boolean) => void
  headerHeight: number
  setHeaderHeight: (v: number) => void
}

const Ctx = createContext<RevealCtx | null>(null)

function useReveal(): RevealCtx {
  const c = useContext(Ctx)
  if (!c)
    throw new Error(
      'TopNavReveal components must be used within TopNavRevealProvider',
    )
  return c
}

// 公開レイアウト全体をくるむ Provider。Shell（ヘッダー側）と Sentinel（本文側）で状態を共有する。
export function TopNavRevealProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [revealed, setRevealed] = useState(false)
  const [headerHeight, setHeaderHeight] = useState(0)
  return (
    <Ctx.Provider
      value={{ revealed, setRevealed, headerHeight, setHeaderHeight }}
    >
      {children}
    </Ctx.Provider>
  )
}

// SiteHeader をくるむシェル。TOPのみ fixed 出し入れ、下層は素通し（従来挙動）。
export function TopNavRevealShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isTop = pathname === '/'
  const { revealed, setRevealed, headerHeight, setHeaderHeight } = useReveal()
  const ref = useRef<HTMLDivElement | null>(null)

  // TOPに来たら最上部状態（隠し）から始める（下層→TOPのクライアント遷移で前回値を引きずらない）。
  useEffect(() => {
    if (isTop) setRevealed(false)
  }, [isTop, setRevealed])

  // 固定ヘッダーの実測高をセンチネル側の rootMargin / scroll-padding に供給（折返し・文字サイズ・
  // SPドロワー開閉で高さが変わるため ResizeObserver で追従）。
  useEffect(() => {
    if (!isTop) return
    const el = ref.current
    if (!el) return
    const measure = () => setHeaderHeight(el.getBoundingClientRect().height)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [isTop, setHeaderHeight])

  // 固定表示中にアンカー/スキップ先がヘッダー下に隠れないよう scroll-padding を確保（TOPのみ）。
  useEffect(() => {
    if (!isTop) return
    const html = document.documentElement
    const prev = html.style.scrollPaddingTop
    html.style.scrollPaddingTop = `${Math.round(headerHeight)}px`
    return () => {
      html.style.scrollPaddingTop = prev
    }
  }, [isTop, headerHeight])

  // 下層ページ：従来どおり（ラッパも足さず素通し＝レイアウト・挙動に一切影響なし）。
  if (!isTop) return <>{children}</>

  // TOP：fixed で translateY(-100%→0)+opacity をアニメ。隠れている間は inert で
  // フォーカス順序から外す（最上部では中央メニューが導線＝自然なタブ順を保つ）。
  return (
    <div
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 transition-[transform,opacity] duration-[220ms] ease-out will-change-transform motion-reduce:transition-none"
      style={{
        transform: revealed ? 'translateY(0)' : 'translateY(-100%)',
        opacity: revealed ? 1 : 0,
      }}
      aria-hidden={!revealed}
      // React 19 の inert：隠れている間は配下をキーボード/支援技術から除外
      inert={!revealed ? true : undefined}
    >
      {children}
    </div>
  )
}

// KV中央メニュー末尾に置く監視用センチネル（高さ0・不可視）。TOPページだけが描画する。
export function TopNavSentinel() {
  const { setRevealed, headerHeight } = useReveal()
  const ref = useRef<HTMLDivElement | null>(null)

  // マウント時に最上部（隠し）から始める。IO 初回コールバックで即・正値に補正される。
  useEffect(() => {
    setRevealed(false)
  }, [setRevealed])

  const onIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const e = entries[0]
      if (!e) return
      // 中央メニュー末尾が上端より上へ抜けている間だけナビを出す。
      // rootMargin の負マージンで「ヘッダー1枚ぶん手前」で true になる＝退出と進入が重なり空白ゼロ。
      setRevealed(!e.isIntersecting && e.boundingClientRect.top < headerHeight)
    },
    [setRevealed, headerHeight],
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(onIntersect, {
      threshold: 0,
      // 上端を headerHeight ぶん内側へ寄せ、消失点より手前で出し始める（空白フレーム防止）。
      rootMargin: `-${Math.round(headerHeight)}px 0px 0px 0px`,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [onIntersect, headerHeight])

  return <div ref={ref} aria-hidden className="h-0 w-full" />
}
