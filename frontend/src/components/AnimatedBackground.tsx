const orbs = [
  { color: 'rgba(139, 92, 246, 0.3)', size: 400, left: '5%', top: '15%', tx: 120, ty: 80, dur: 20 },
  { color: 'rgba(6, 182, 212, 0.2)', size: 300, left: '65%', top: '55%', tx: -90, ty: -70, dur: 25 },
  { color: 'rgba(168, 85, 247, 0.25)', size: 350, left: '45%', top: '5%', tx: 70, ty: 110, dur: 18 },
  { color: 'rgba(45, 212, 191, 0.2)', size: 280, left: '25%', top: '75%', tx: -110, ty: -50, dur: 22 },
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
      {orbs.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
            filter: 'blur(100px)',
            left: orb.left,
            top: orb.top,
            animation: `orb-${i} ${orb.dur}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}
