import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressBar({ current = 0, total = 5, className = '' }) {
  const safeTotal = Math.max(1, total);
  const clamped = Math.min(safeTotal, Math.max(0, current));
  const percent = Math.round((clamped / safeTotal) * 100);

  return (
    <div
      className={['flex items-center gap-3 w-full', className].join(' ')}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={clamped}
      aria-label={`Tiến độ ${clamped} trên ${safeTotal}`}
    >
      <div className="relative flex-1 h-[16px] bg-slate-200 rounded-full overflow-hidden shadow-inner">
        <motion.div
          className="h-full bg-[#22C55E] rounded-full relative"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
        >
          {/* Glossy Otsimo-style top highlight */}
          <div className="absolute inset-x-2 top-[3px] h-[4px] bg-white/35 rounded-full" />
        </motion.div>
      </div>

      {/* Golden Star Badge */}
      <motion.div
        key={clamped}
        initial={{ scale: 0.85, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 15 }}
        className="flex items-center gap-1.5 bg-amber-50 border-2 border-[#FACC15] rounded-full px-3 py-1 shadow-sm shrink-0"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="#FACC15"
          stroke="#CA8A04"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        <span className="text-[24px] leading-none font-black text-amber-900 tabular-nums">
          {clamped}/{safeTotal}
        </span>
      </motion.div>
    </div>
  );
}
