import React from 'react';
import { motion } from 'framer-motion';
import { playPop, speakVi } from '../../utils/soundEngine';

const TILE_THEMES = {
  white: 'bg-white border-slate-300 text-slate-800',
  blue: 'bg-[#E0F2FE] border-[#00A8FF] text-[#0369A1]',
  solidBlue: 'bg-[#00A8FF] border-[#0077CC] text-white',
  yellow: 'bg-[#FEF08A] border-[#CA8A04] text-amber-950',
  green: 'bg-[#DCFCE7] border-[#22C55E] text-emerald-950',
  coral: 'bg-[#FFE4E6] border-[#F43F5E] text-rose-950',
  wood: 'bg-[#FEF3C7] border-[#92400E] text-amber-950',
};

export default function ToyTile({
  children,
  label,
  theme = 'white',
  highlighted = false,
  dimmed = false,
  selected = false,
  draggable = false,
  onClick,
  onDragEnd,
  speakOnTap = '',
  className = '',
  ariaLabel,
  ...rest
}) {
  const themeCls = TILE_THEMES[theme] || TILE_THEMES.white;

  const handleTap = (event) => {
    if (dimmed) return;
    playPop();
    if (speakOnTap) {
      speakVi(speakOnTap);
    }
    if (onClick) {
      onClick(event);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleTap}
      drag={draggable && !dimmed}
      dragSnapToOrigin={draggable}
      dragElastic={0.18}
      onDragEnd={onDragEnd}
      whileHover={dimmed ? undefined : { y: -2 }}
      whileTap={dimmed ? undefined : { y: 4 }}
      animate={
        highlighted
          ? {
              scale: [1, 1.08, 1],
              boxShadow: [
                '0 0 0 0 rgba(250, 204, 21, 0)',
                '0 0 0 12px rgba(250, 204, 21, 0.45)',
                '0 0 0 0 rgba(250, 204, 21, 0)',
              ],
            }
          : { scale: 1 }
      }
      transition={
        highlighted
          ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }
          : { type: 'spring', stiffness: 360, damping: 24 }
      }
      aria-label={ariaLabel || label}
      aria-pressed={selected || undefined}
      className={[
        'tactile-3d relative inline-flex flex-col items-center justify-center gap-2',
        'min-w-[84px] min-h-[84px] px-5 py-4 rounded-3xl',
        'border-2 border-b-[6px] font-extrabold select-none',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]/50 focus-visible:ring-offset-2',
        draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
        dimmed ? 'opacity-40 cursor-default' : '',
        selected ? 'ring-4 ring-[#22C55E] ring-offset-2' : '',
        highlighted ? 'ring-4 ring-[#FACC15] z-10' : '',
        themeCls,
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
      {label ? (
        <span className="text-[24px] leading-tight font-extrabold tracking-tight">
          {label}
        </span>
      ) : null}
    </motion.button>
  );
}
