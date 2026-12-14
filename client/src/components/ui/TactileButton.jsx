import React from 'react';
import { playPop, speakVi } from '../../utils/soundEngine';

const VARIANT_CLASSES = {
  blue: 'bg-[#00A8FF] border-[#0077CC] text-white hover:bg-[#1BB3FF]',
  yellow: 'bg-[#FACC15] border-[#CA8A04] text-slate-900 hover:bg-[#FDE047]',
  green: 'bg-[#22C55E] border-[#15803D] text-white hover:bg-[#34D36B]',
  coral: 'bg-[#F43F5E] border-[#BE123C] text-white hover:bg-[#FB5472]',
  white: 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50',
  mint: 'bg-[#34D399] border-[#059669] text-slate-900 hover:bg-[#4ADE80]',
  wood: 'bg-[#92400E] border-[#5C2606] text-amber-50 hover:bg-[#A14B12]',
};

const SIZE_CLASSES = {
  sm: 'min-h-[48px] px-4 py-2 text-[18px] rounded-2xl',
  md: 'min-h-[60px] px-6 py-3 text-[24px] rounded-2xl',
  lg: 'min-h-[80px] min-w-[80px] px-8 py-4 text-[26px] rounded-3xl',
};

export default function TactileButton({
  children,
  variant = 'blue',
  size = 'md',
  className = '',
  onClick,
  disabled = false,
  silent = false,
  speakText = '',
  type = 'button',
  ariaLabel,
  ...rest
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.blue;
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const handleClick = (event) => {
    if (disabled) return;
    if (!silent) {
      playPop();
    }
    if (speakText) {
      speakVi(speakText);
    }
    if (onClick) {
      onClick(event);
    }
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      aria-label={ariaLabel}
      className={[
        'tactile-3d inline-flex items-center justify-center gap-3 font-extrabold select-none',
        'border-2 border-b-[6px] shadow-sm cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]/50 focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0',
        variantCls,
        sizeCls,
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
