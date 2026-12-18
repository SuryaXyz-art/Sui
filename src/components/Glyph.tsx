import { GLYPHS, ICONS, type GlyphKind, type IconName } from '../lib/icons'

// Card-type glyph, drawn on a 100×100 grid.
export function Glyph({ kind, size = 120, color = '#fff' }: { kind: GlyphKind; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d={GLYPHS[kind]} stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Small UI icon, drawn on a 24×24 grid.
export function Icon({ name, size = 20, color = 'currentColor', stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={ICONS[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
