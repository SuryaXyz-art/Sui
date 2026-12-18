import type { GlyphKind } from '../lib/archetypes'

// Simple line icons for each card type, drawn on a 100×100 grid.
const PATHS: Record<GlyphKind, string> = {
  blocks: 'M20 60h25v25H20zM55 60h25v25H55zM37 28h25v25H37z',
  gear: 'M50 30a20 20 0 1 0 0.01 0M50 12v10M50 78v10M12 50h10M78 50h10M23 23l7 7M70 70l7 7M77 23l-7 7M30 70l-7 7',
  whale: 'M12 58c10-22 50-26 66-6 4-8 8-12 12-12-2 8-4 14-10 20-8 16-36 22-56 12-6-3-10-8-12-14zM30 54h1M40 30c0-6 4-10 4-14M44 30c2-6 8-8 8-12',
  coin: 'M50 18a32 32 0 1 0 0.01 0M42 34h12a8 8 0 0 1 0 16H42zM42 50h14a8 8 0 0 1 0 16H42zM42 30v40M48 28v6M48 66v6',
  book: 'M18 28h30v50H18zM52 28h30v50H52zM24 40h18M24 50h18M24 60h12M58 40h18M58 50h18M58 60h12',
  box: 'M50 15l32 16v38L50 85 18 69V31zM18 31l32 16 32-16M50 47v38',
  vault: 'M18 22h64v58H18zM50 51a14 14 0 1 0 0.01 0M50 37v-6M50 71v-6M36 51h-6M70 51h-6M24 80v6M76 80v6',
  swap: 'M20 38h52l-12-12M80 62H28l12 12',
  moon: 'M62 16a36 36 0 1 0 22 52A30 30 0 0 1 62 16zM24 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  compass: 'M50 14a36 36 0 1 0 0.01 0M62 38L56 56 38 62 44 44zM50 18v6M50 76v6M18 50h6M76 50h6',
  drop: 'M50 12C38 32 24 46 24 62a26 26 0 0 0 52 0c0-16-14-30-26-50zM38 62a12 12 0 0 0 12 12',
  ghost: 'M26 84V46a24 24 0 0 1 48 0v38l-8-8-8 8-8-8-8 8-8-8zM40 46h1M60 46h1',
}

export function Glyph({ kind, size = 120, color = '#fff' }: { kind: GlyphKind; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d={PATHS[kind]} stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
