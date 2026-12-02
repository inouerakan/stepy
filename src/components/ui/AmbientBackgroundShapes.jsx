import { motion } from 'motion/react';

const SHAPES = [
  {
    id: 'sparkle-top-right',
    type: 'sparkle',
    color: '#B5ACF8',
    className: 'top-[4%] right-[3%] w-28 h-28 sm:w-40 sm:h-40 opacity-[0.25]',
    animate: { y: [0, 28, -10, 0], x: [0, -18, 8, 0], rotate: [0, 28, -12, 0], scale: [1, 1.06, 1] },
    duration: 13,
  },
  {
    id: 'scallop-top-left',
    type: 'scallop',
    color: '#F6D96B',
    className: 'top-[10%] left-[4%] md:left-[18%] w-24 h-24 sm:w-36 sm:h-36 opacity-[0.26]',
    animate: { y: [0, -28, 12, 0], x: [0, 14, 0], rotate: [0, 360] },
    duration: 24,
  },
  {
    id: 'wavy-top-center',
    type: 'wavy',
    color: '#9FB472',
    className: 'top-[7%] left-[46%] w-16 h-28 sm:w-22 sm:h-36 opacity-[0.2]',
    animate: { y: [0, 26, -8, 0], x: [0, 14, -10, 0], rotate: [-14, 14, -14] },
    duration: 14,
  },
  {
    id: 'leaf-top-mid-right',
    type: 'leaf',
    color: '#A9CEFA',
    className: 'top-[18%] right-[24%] w-20 h-20 sm:w-28 sm:h-28 opacity-[0.22]',
    animate: { x: [0, 26, -12, 0], y: [0, -22, 10, 0], rotate: [0, 28, -10, 0] },
    duration: 15,
  },
  {
    id: 'asterisk-mid-left',
    type: 'asterisk',
    color: '#F6BBE0',
    className: 'top-[33%] left-[2%] md:left-[19%] w-24 h-24 sm:w-32 sm:h-32 opacity-[0.24]',
    animate: { rotate: [0, 360], y: [0, 20, -10, 0], x: [0, 12, 0] },
    duration: 26,
  },
  {
    id: 'quatrefoil-mid-center',
    type: 'quatrefoil',
    color: '#F6D3B8',
    className: 'top-[36%] left-[38%] w-24 h-24 sm:w-32 sm:h-32 opacity-[0.21]',
    animate: { y: [0, -26, 12, 0], x: [0, 20, -10, 0], rotate: [0, -32, 12, 0], scale: [1, 1.05, 1] },
    duration: 14,
  },
  {
    id: 'flower-mid-right',
    type: 'flower',
    color: '#F6BBE0',
    className: 'top-[42%] right-[4%] w-28 h-28 sm:w-38 sm:h-38 opacity-[0.24]',
    animate: { x: [0, -26, 10, 0], y: [0, 24, -12, 0], rotate: [0, -36, 14, 0] },
    duration: 13,
  },
  {
    id: 'crescent-upper-right',
    type: 'crescent',
    color: '#B5ACF8',
    className: 'top-[28%] right-[14%] hidden sm:block w-24 h-24 opacity-[0.22]',
    animate: { rotate: [-22, 22, -22], y: [0, 24, -10, 0], x: [0, -14, 0] },
    duration: 12,
  },
  {
    id: 'arch-mid-right',
    type: 'arch',
    color: '#BCEBE4',
    className: 'top-[58%] right-[22%] w-28 h-20 sm:w-36 sm:h-24 opacity-[0.25]',
    animate: { x: [0, 26, -12, 0], y: [0, -22, 10, 0], rotate: [-10, 14, -10] },
    duration: 13,
  },
  {
    id: 'steps-mid-left',
    type: 'steps',
    color: '#9FB472',
    className: 'top-[54%] left-[8%] md:left-[26%] hidden sm:block w-22 h-22 opacity-[0.19]',
    animate: { y: [0, 26, -10, 0], x: [0, -18, 10, 0], rotate: [-12, 12, -12] },
    duration: 15,
  },
  {
    id: 'clover-bottom-left',
    type: 'clover',
    color: '#A9CEFA',
    className: 'bottom-[8%] left-[4%] md:left-[20%] w-28 h-28 sm:w-40 sm:h-40 opacity-[0.25]',
    animate: { y: [0, -28, 12, 0], x: [0, 20, -10, 0], rotate: [0, 32, -12, 0], scale: [1, 1.06, 1] },
    duration: 14,
  },
  {
    id: 'half-sun-bottom-mid-left',
    type: 'half-sun',
    color: '#F6D96B',
    className: 'bottom-[14%] left-[34%] hidden md:block w-32 h-20 opacity-[0.24]',
    animate: { y: [0, -22, 10, 0], x: [0, 16, 0], rotate: [-14, 14, -14] },
    duration: 13,
  },
  {
    id: 'hourglass-bottom-center',
    type: 'hourglass',
    color: '#B5ACF8',
    className: 'bottom-[22%] right-[34%] w-22 h-22 sm:w-28 sm:h-28 opacity-[0.2]',
    animate: { rotate: [-28, 28, -28], y: [0, 24, -12, 0], x: [0, -14, 0] },
    duration: 15,
  },
  {
    id: 'double-semi-lower-left',
    type: 'double-semi',
    color: '#BCEBE4',
    className: 'bottom-[30%] left-[6%] md:left-[22%] w-20 h-24 sm:w-26 sm:h-30 opacity-[0.22]',
    animate: { x: [0, 24, -10, 0], y: [0, -20, 10, 0], rotate: [-12, 18, -12] },
    duration: 14,
  },
  {
    id: 'frame-diamond-bottom-mid',
    type: 'frame-diamond',
    color: '#A9CEFA',
    className: 'bottom-[6%] right-[26%] hidden sm:block w-24 h-24 opacity-[0.21]',
    animate: { rotate: [0, 32, -14, 0], y: [0, -24, 10, 0], x: [0, 14, 0] },
    duration: 16,
  },
  {
    id: 'sunburst-bottom-right',
    type: 'sunburst',
    color: '#F6D3B8',
    className: 'bottom-[4%] right-[4%] w-32 h-32 sm:w-44 sm:h-44 opacity-[0.26]',
    animate: { rotate: [0, 360], y: [0, -20, 10, 0] },
    duration: 28,
  },
];

function ShapeSvg({ type, color }) {
  switch (type) {
    case 'sparkle':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            d="M50 4 C55 34 66 45 96 50 C66 55 55 66 50 96 C45 66 34 55 4 50 C34 45 45 34 50 4 Z"
            fill={color}
          />
        </svg>
      );
    case 'scallop':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            d="M50 5 C57 5 61 12 68 10 C75 8 81 15 86 20 C91 25 94 33 91 40 C98 46 98 54 91 60 C94 67 91 75 86 80 C81 85 75 92 68 90 C61 88 57 95 50 95 C43 95 39 88 32 90 C25 92 19 85 14 80 C9 75 6 67 9 60 C2 54 2 46 9 40 C6 33 9 25 14 20 C19 15 25 8 32 10 C39 12 43 5 50 5 Z"
            fill={color}
          />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <g fill={color}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="50"
                cy="24"
                rx="11"
                ry="22"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="14" />
          </g>
        </svg>
      );
    case 'asterisk':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <g fill={color}>
            {[0, 45, 90, 135].map((deg) => (
              <rect
                key={deg}
                x="44"
                y="8"
                width="12"
                height="84"
                rx="4"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
        </svg>
      );
    case 'clover':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <g fill={color}>
            <circle cx="34" cy="34" r="22" />
            <circle cx="66" cy="34" r="22" />
            <circle cx="34" cy="66" r="22" />
            <circle cx="66" cy="66" r="22" />
          </g>
        </svg>
      );
    case 'quatrefoil':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            d="M20 12 H44 C44 26 56 26 56 12 H80 V36 C66 36 66 64 80 64 V88 H56 C56 74 44 74 44 88 H20 V64 C34 64 34 36 20 36 Z"
            fill={color}
          />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M16 84 C16 36 46 16 84 16 C84 54 64 84 16 84 Z" fill={color} />
        </svg>
      );
    case 'crescent':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            d="M66 12 C40 12 20 30 20 50 C20 70 40 88 66 88 C50 78 44 65 44 50 C44 35 50 22 66 12 Z"
            fill={color}
          />
        </svg>
      );
    case 'steps':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="15,85 15,15 40,15 40,40 65,40 65,62 88,62 88,85" fill={color} />
        </svg>
      );
    case 'wavy':
      return (
        <svg viewBox="0 0 80 140" className="w-full h-full">
          <path
            d="M22 10 C38 25 38 45 22 60 C6 75 6 95 22 110 C32 120 34 128 28 134 L56 134 C62 122 58 108 46 96 C32 82 32 68 46 54 C60 40 60 22 46 10 Z"
            fill={color}
          />
        </svg>
      );
    case 'sunburst':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon
            fill={color}
            points={Array.from({ length: 24 }, (_, i) => {
              const angle = (i * Math.PI) / 12;
              const r = i % 2 === 0 ? 46 : 30;
              return `${50 + r * Math.cos(angle)},${50 + r * Math.sin(angle)}`;
            }).join(' ')}
          />
        </svg>
      );
    case 'half-sun':
      return (
        <svg viewBox="0 0 120 70" className="w-full h-full">
          <g fill={color}>
            <rect x="12" y="54" width="96" height="10" rx="3" />
            {[-60, -35, -12, 12, 35, 60].map((deg) => (
              <rect
                key={deg}
                x="56"
                y="14"
                width="8"
                height="44"
                rx="3"
                transform={`rotate(${deg} 60 58)`}
              />
            ))}
          </g>
        </svg>
      );
    case 'arch':
      return (
        <svg viewBox="0 0 120 70" className="w-full h-full">
          <path
            d="M15 62 A45 45 0 0 1 105 62 L83 62 A23 23 0 0 0 37 62 Z"
            fill={color}
          />
        </svg>
      );
    case 'double-semi':
      return (
        <svg viewBox="0 0 100 110" className="w-full h-full">
          <path d="M55 12 A42 42 0 0 0 55 96 Z" fill={color} />
          <path d="M90 12 A42 42 0 0 0 90 96 Z" fill={color} />
        </svg>
      );
    case 'frame-diamond':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            fill={color}
            fillRule="evenodd"
            d="M12 12 H88 V88 H12 Z M50 22 C54 42 58 46 78 50 C58 54 54 58 50 78 C46 58 42 54 22 50 C42 46 46 42 50 22 Z"
          />
        </svg>
      );
    case 'hourglass':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="16,12 84,12 50,50" fill={color} />
          <polygon points="50,50 84,88 16,88" fill={color} />
        </svg>
      );
  }
}

export function AmbientBackgroundShapes() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0"
    >
      {SHAPES.map((shape) => {
        const isFullSpin = Boolean(shape.animate.rotate && shape.animate.rotate[1] === 360);
        return (
          <motion.div
            key={shape.id}
            className={`absolute ${shape.className}`}
            animate={shape.animate}
            transition={{
              repeat: Infinity,
              repeatType: isFullSpin ? 'loop' : 'mirror',
              duration: shape.duration,
              ease: isFullSpin ? 'linear' : 'easeInOut',
            }}
          >
            <ShapeSvg type={shape.type} color={shape.color} />
          </motion.div>
        );
      })}
    </div>
  );
}
