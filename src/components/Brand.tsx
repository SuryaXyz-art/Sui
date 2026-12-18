// Official Sui logo files from the Sui brand media kit, used unmodified,
// in white on dark backgrounds, with clear space around them.

export function SuiLogo({ height = 28 }: { height?: number }) {
  return <img src="/brand/sui-logo-full-white.svg" alt="Sui" height={height} style={{ height, width: 'auto', display: 'block' }} />
}

export function SuiDroplet({ height = 24, color = 'white' }: { height?: number; color?: 'white' | 'blue' }) {
  return (
    <img
      src={color === 'blue' ? '/brand/sui-droplet-blue.svg' : '/brand/sui-droplet-white.svg'}
      alt="Sui"
      height={height}
      style={{ height, width: 'auto', display: 'block' }}
    />
  )
}
