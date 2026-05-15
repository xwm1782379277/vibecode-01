const orbs = [
  { color: 'rgba(0, 122, 255, 0.22)', size: 520, left: '-10%', top: '-6%', tx: 68, ty: 52, dur: 28 },
  { color: 'rgba(90, 200, 250, 0.18)', size: 460, left: '70%', top: '2%', tx: -64, ty: 72, dur: 32 },
  { color: 'rgba(255, 255, 255, 0.74)', size: 520, left: '36%', top: '62%', tx: 54, ty: -48, dur: 34 },
  { color: 'rgba(175, 82, 222, 0.12)', size: 360, left: '8%', top: '72%', tx: 54, ty: -38, dur: 36 },
];

const orbKeyframes = orbs
  .map(
    (orb, i) => `
@keyframes orb-${i} {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(${orb.tx}px, ${orb.ty}px) scale(1.1); }
  50% { transform: translate(${-orb.tx * 0.5}px, ${-orb.ty * 0.8}px) scale(0.95); }
  75% { transform: translate(${orb.tx * 0.7}px, ${-orb.ty * 0.3}px) scale(1.05); }
}`
  )
  .join('\n');

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: -1 }}>
      <style>{orbKeyframes}</style>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(145deg, rgba(249, 251, 253, 0.92), rgba(231, 241, 250, 0.74) 48%, rgba(248, 249, 251, 0.9))',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.55) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, transparent, black 18%, black 70%, transparent)',
        }}
      />
      {orbs.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
            filter: 'blur(92px)',
            left: orb.left,
            top: orb.top,
            animation: `orb-${i} ${orb.dur}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}
