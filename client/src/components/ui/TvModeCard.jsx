import React from 'react';
import { motion } from 'framer-motion';
import { playPop, speakVi } from '../../utils/soundEngine';

/**
 * Mini illustrated previews inside each Todo Math TV screen.
 */
function ScreenPreview({ variant }) {
  if (variant === 'counting') {
    return (
      <div className="w-full h-full bg-[#E0F2FE] flex flex-col justify-between p-3 relative overflow-hidden">
        {/* Mini Ten-Frame Grid */}
        <div className="grid grid-cols-5 gap-1.5 bg-amber-100/90 border-2 border-amber-300 rounded-xl p-2 shadow-inner">
          {[true, true, true, false, false].map((filled, i) => (
            <div
              key={i}
              className="aspect-square rounded-lg bg-white/80 inner-slot-shadow flex items-center justify-center"
            >
              {filled ? (
                <svg viewBox="0 0 32 32" className="w-5 h-5" aria-hidden="true">
                  <circle cx="16" cy="18" r="10" fill="#F43F5E" />
                  <path d="M16 8 C16 4, 20 3, 21 6" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  <ellipse cx="20" cy="7" rx="3.5" ry="2" fill="#22C55E" transform="rotate(-20 20 7)" />
                </svg>
              ) : null}
            </div>
          ))}
        </div>
        {/* Bottom Number Tiles */}
        <div className="flex items-center justify-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-white border-2 border-b-4 border-slate-300 flex items-center justify-center text-[22px] font-black text-[#0077CC]">
            2
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#FACC15] border-2 border-b-4 border-[#CA8A04] flex items-center justify-center text-[24px] font-black text-slate-900">
            3
          </div>
          <div className="w-10 h-10 rounded-xl bg-white border-2 border-b-4 border-slate-300 flex items-center justify-center text-[22px] font-black text-[#0077CC]">
            4
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'merge-split') {
    return (
      <div className="w-full h-full bg-[#FEF9C3] relative overflow-hidden p-3 flex flex-col justify-center items-center gap-2.5">
        {/* Subtle notebook grid */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'linear-gradient(to right, #FDE047 1px, transparent 1px), linear-gradient(to bottom, #FDE047 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        {/* Number bars 1 + 2 */}
        <div className="relative z-10 flex items-center gap-2">
          <div className="h-9 px-3 rounded-xl bg-[#00A8FF] border-2 border-b-4 border-[#0077CC] text-white font-black text-[22px] flex items-center justify-center">
            1
          </div>
          <span className="text-[24px] font-black text-slate-700">+</span>
          <div className="h-9 w-16 rounded-xl bg-[#F97316] border-2 border-b-4 border-[#C2410C] text-white font-black text-[22px] flex items-center justify-center gap-1">
            <span>2</span>
          </div>
        </div>
        <div className="relative z-10 h-9 w-28 rounded-xl bg-[#22C55E] border-2 border-b-4 border-[#15803D] text-white font-black text-[22px] flex items-center justify-center shadow-sm">
          = 3
        </div>
      </div>
    );
  }

  if (variant === 'word-meaning') {
    return (
      <div className="w-full h-full bg-[#F8FAFC] p-3 flex flex-col items-center justify-between">
        {/* Otsimo word pill + speaker */}
        <div className="flex items-center gap-2 bg-white rounded-2xl px-3 py-1.5 shadow-sm border border-sky-100">
          <span className="text-[20px] font-black text-slate-800">Cái cốc</span>
          <span className="w-7 h-7 rounded-full bg-[#00A8FF] border-b-2 border-[#0077CC] flex items-center justify-center text-white">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          </span>
        </div>
        {/* Two clean picture cards */}
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <div className="bg-white rounded-2xl border-2 border-b-4 border-[#22C55E] py-2 flex items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <path d="M9 10 H25 L23 28 C23 30 21 31 17 31 C13 31 11 30 11 28 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
              <path d="M25 14 C29 14 30 22 24 23" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div className="bg-white rounded-2xl border-2 border-b-4 border-slate-200 py-2 flex items-center justify-center opacity-75">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <polygon points="18 5 22 14 31 15 24 21 26 30 18 25 10 30 12 21 5 15 14 14" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#EFF6FF] p-3 flex flex-col items-center justify-between">
      {/* Mini Illustration Banner */}
      <div className="w-full h-14 bg-white rounded-2xl border border-sky-100 flex items-center justify-center gap-3 px-3">
        <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="14" r="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <circle cx="15" cy="13" r="1.4" fill="#1E293B" />
          <circle cx="21" cy="13" r="1.4" fill="#1E293B" />
          <path d="M15 17 Q18 19.5 21 17" stroke="#1E293B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M10 30 C10 24 26 24 26 30" fill="#00A8FF" />
        </svg>
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="17" r="9" fill="#FDBA74" stroke="#C2410C" strokeWidth="2" />
          <path d="M9 15 Q16 10 23 15" fill="#FB7185" />
        </svg>
      </div>
      {/* 3-Color Puzzle Slots */}
      <div className="flex items-center justify-center gap-1.5 w-full">
        <div className="flex-1 py-1.5 rounded-xl bg-[#00A8FF] border-b-4 border-[#0077CC] text-white text-center font-black text-[16px]">
          Bé
        </div>
        <div className="flex-1 py-1.5 rounded-xl bg-[#F59E0B] border-b-4 border-[#B45309] text-white text-center font-black text-[16px]">
          ăn
        </div>
        <div className="flex-1 py-1.5 rounded-xl bg-[#22C55E] border-b-4 border-[#15803D] text-white text-center font-black text-[16px]">
          bánh
        </div>
      </div>
    </div>
  );
}

/**
 * Todo Math inspired wooden-signed TV mode card with two little charcoal legs and a leaf.
 */
export default function TvModeCard({
  title,
  variant = 'counting',
  leafPosition = 'right',
  onSelect,
}) {
  const handleClick = () => {
    playPop();
    speakVi(title);
    if (onSelect) {
      onSelect();
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ y: -5, scale: 1.015 }}
      whileTap={{ y: 4, scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="group relative flex flex-col items-center w-full max-w-[360px] mx-auto cursor-pointer select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 rounded-[32px] p-1"
      aria-label={`Chọn bài ${title}`}
    >
      {/* Wooden Sign Board on Top of TV */}
      <div className="relative z-20 w-[86%] -mb-3">
        <div
          className="relative bg-[#78350F] border-2 border-[#451A03] border-b-[5px] rounded-xl px-4 py-2 shadow-md overflow-visible"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 7px)',
          }}
        >
          {/* Subtle wood notch detail left & right */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-3 bg-[#4DB68D] rounded-r-full"
          />
          <span
            aria-hidden="true"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-3 bg-[#4DB68D] rounded-l-full"
          />

          {/* Attached Green Leaf */}
          <svg
            width="34"
            height="28"
            viewBox="0 0 34 28"
            aria-hidden="true"
            className={[
              'absolute -top-3.5 drop-shadow-sm transition-transform duration-200 group-hover:rotate-6',
              leafPosition === 'left' ? '-left-2 -rotate-12' : '-right-2 rotate-12',
            ].join(' ')}
          >
            <path
              d="M4 22 C8 8, 22 3, 30 6 C28 16, 19 25, 6 22 Z"
              fill="#3F7D20"
              stroke="#1E4610"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M6 21 C14 16, 21 11, 28 7"
              stroke="#86EFAC"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          <span className="block text-center text-[#FEF3C7] text-[24px] leading-tight font-extrabold tracking-tight drop-shadow-[0_1px_0_rgba(0,0,0,0.45)]">
            {title}
          </span>
        </div>
      </div>

      {/* Chunky Charcoal TV Body */}
      <div className="relative z-10 w-full bg-[#374151] rounded-[30px] p-4 pt-5 border-2 border-[#1F2937] border-b-[8px] shadow-[0_10px_20px_rgba(15,23,42,0.16)]">
        {/* Subtle TV bezel reflection */}
        <div
          aria-hidden="true"
          className="absolute top-2 left-6 right-6 h-1.5 rounded-full bg-white/10 pointer-events-none"
        />

        {/* Inner TV Screen */}
        <div
          aria-hidden="true"
          className="w-full h-[156px] rounded-[20px] overflow-hidden border-[3px] border-[#1F2937] bg-white shadow-inner"
        >
          <ScreenPreview variant={variant} />
        </div>
      </div>

      {/* Two Stubby TV Legs & Ground Shadow (matching Todo Math screenshot) */}
      <div className="relative z-0 w-[76%] flex items-start justify-between -mt-1 px-4">
        {/* Left Leg */}
        <svg width="42" height="22" viewBox="0 0 42 22" aria-hidden="true">
          <path
            d="M24 0 L24 12 C24 16, 18 19, 10 19 C5 19, 3 16, 6 13 C9 10, 14 11, 15 11 L15 0 Z"
            fill="#374151"
            stroke="#1F2937"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="16" r="2.2" fill="#1F2937" />
        </svg>

        {/* Right Leg */}
        <svg width="42" height="22" viewBox="0 0 42 22" aria-hidden="true">
          <path
            d="M18 0 L18 12 C18 16, 24 19, 32 19 C37 19, 39 16, 36 13 C33 10, 28 11, 27 11 L27 0 Z"
            fill="#374151"
            stroke="#1F2937"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="16" r="2.2" fill="#1F2937" />
        </svg>
      </div>

      {/* Mint Ground Shadow under TV feet */}
      <div
        aria-hidden="true"
        className="w-[82%] h-2.5 -mt-1.5 rounded-full bg-[#2B7A5C]/35"
      />
    </motion.button>
  );
}
