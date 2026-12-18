// Animated background: glowing light, rising bubbles and layered waves.

const BUBBLES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53) % 100,
  size: 6 + ((i * 7) % 18),
  delay: (i * 1.7) % 14,
  duration: 12 + ((i * 5) % 12),
}))

export function Ocean() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="glow glow-a" />
      <div className="glow glow-b" />
      <div className="glow glow-c" />
      <div className="grid-lines" />
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
          }}
        />
      ))}
      <svg className="waves" viewBox="0 0 1440 220" preserveAspectRatio="none">
        <path className="wave w1" d="M0 120c120-30 240-30 360 0s240 30 360 0 240-30 360 0 240 30 360 0v100H0z" />
        <path className="wave w2" d="M0 150c120-24 240-24 360 0s240 24 360 0 240-24 360 0 240 24 360 0v70H0z" />
        <path className="wave w3" d="M0 180c120-18 240-18 360 0s240 18 360 0 240-18 360 0 240 18 360 0v40H0z" />
      </svg>
    </div>
  )
}
