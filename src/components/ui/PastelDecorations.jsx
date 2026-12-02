import { motion } from 'motion/react';

export function ScallopBadge({ color = '#F6BBE0', size = 44, spin = false, children, className = '' }) {
  return (
    <motion.div
      whileHover={{ scale: 1.08, rotate: 12 }}
      animate={spin ? { rotate: [0, 360] } : undefined}
      transition={
        spin
          ? { repeat: Infinity, duration: 24, ease: 'linear' }
          : { type: 'spring', stiffness: 300, damping: 18 }
      }
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xs">
        <path
          d="M50 4 C57 4 61 12 68 10 C75 8 81 15 86 20 C91 25 94 33 91 40 C98 46 98 54 91 60 C94 67 91 75 86 80 C81 85 75 92 68 90 C61 88 57 96 50 96 C43 96 39 88 32 90 C25 92 19 85 14 80 C9 75 6 67 9 60 C2 54 2 46 9 40 C6 33 9 25 14 20 C19 15 25 8 32 10 C39 12 43 4 50 4 Z"
          fill={color}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-ink font-bold">
        {children}
      </div>
    </motion.div>
  );
}

export function ProgressRing({
  progress = 0,
  size = 78,
  strokeWidth = 7,
  trackColor = 'rgba(17,17,17,0.12)',
  fillColor = '#111111',
  label,
  sublabel,
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={fillColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-sm font-extrabold text-ink">{label ?? `${Math.round(clamped)}%`}</span>
        {sublabel ? <span className="text-[10px] font-medium text-ink-muted">{sublabel}</span> : null}
      </div>
    </div>
  );
}

export function StudyMoodSticker({ mood = 'happy', size = 42, float = false, className = '' }) {
  const configs = {
    happy: { bg: '#B9F37E', eyes: 'smile' },
    spark: { bg: '#F6D96B', eyes: 'open' },
    calm: { bg: '#A9CEFA', eyes: 'sleepy' },
    proud: { bg: '#DFC2F7', eyes: 'open' },
    warm: { bg: '#F6BBE0', eyes: 'smile' },
  };
  const cfg = configs[mood] || configs.happy;

  return (
    <motion.div
      animate={float ? { y: [0, -4, 0], rotate: [0, 3, -3, 0] } : undefined}
      transition={float ? { repeat: Infinity, duration: 3.6, ease: 'easeInOut' } : undefined}
      whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
      className={`inline-flex items-center justify-center rounded-2xl shrink-0 shadow-2xs ${className}`}
      style={{ width: size, height: size, backgroundColor: cfg.bg }}
    >
      <svg viewBox="0 0 40 40" className="w-[68%] h-[68%]">
        {cfg.eyes === 'smile' && (
          <>
            <path d="M11 16 Q14 19 17 16" fill="none" stroke="#111" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M23 16 Q26 19 29 16" fill="none" stroke="#111" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M13 24 Q20 30 27 24" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {cfg.eyes === 'open' && (
          <>
            <circle cx="14" cy="16" r="2.2" fill="#111" />
            <circle cx="26" cy="16" r="2.2" fill="#111" />
            <path d="M14 24 Q20 29 26 24" fill="none" stroke="#111" strokeWidth="2.3" strokeLinecap="round" />
          </>
        )}
        {cfg.eyes === 'sleepy' && (
          <>
            <path d="M11 17 L17 17" stroke="#111" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M23 17 L29 17" stroke="#111" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="20" cy="25" r="2.2" fill="#111" />
          </>
        )}
      </svg>
    </motion.div>
  );
}

export function StackedDeckVisual() {
  return (
    <motion.div
      className="relative h-14 w-24 shrink-0"
      whileHover="hover"
      initial="rest"
    >
      <motion.div
        variants={{
          rest: { rotate: 6, x: 0, y: 0 },
          hover: { rotate: 14, x: 5, y: -2 },
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        className="absolute right-1 top-1 h-12 w-16 rounded-2xl bg-blossom border border-ink/10"
      />
      <motion.div
        variants={{
          rest: { rotate: -6, x: 0, y: 0 },
          hover: { rotate: -14, x: -5, y: -2 },
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        className="absolute right-3 top-0.5 h-12 w-16 rounded-2xl bg-sky border border-ink/10"
      />
      <motion.div
        variants={{
          rest: { y: 0, scale: 1 },
          hover: { y: -3, scale: 1.05 },
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="absolute right-2 top-2 h-12 w-16 rounded-2xl bg-butter border border-ink/15 flex items-center justify-center shadow-xs"
      >
        <span className="text-[11px] font-extrabold text-ink tracking-tight">sin θ</span>
      </motion.div>
    </motion.div>
  );
}
