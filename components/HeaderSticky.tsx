'use client'

import { usePathname } from 'next/navigation'

// TOP(/)だけヘッダーを最上部から常時固定（sticky top-0）。
// 下層ページは素通し＝従来どおりの静的フロー（スクロールで流れる）。
// sticky はフロー内に自身の高さを保持するため、KV（ヒーロー写真＋中央カード）は
// ヘッダー直下に自然に並ぶ（= 上端が食われない。fixed と違い padding 調整は不要）。
// 純粋な CSS 固定なので JS 状態を持たず、ちらつきは発生しない。
export function HeaderSticky({ children }: { children: React.ReactNode }) {
  const isTop = usePathname() === '/'
  if (!isTop) return <>{children}</>
  return <div className="sticky top-0 z-50">{children}</div>
}
