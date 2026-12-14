import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playPop, speakVi } from '../../utils/soundEngine';

const PHRASES = {
  idle: 'Cùng học nhé!',
  happy: 'Giỏi lắm!',
  encourage: 'Thử lại nhé!',
};

/**
 * Rounded yellow block mascot wearing a straw sun hat, accompanied by a little
 * wide-eyed gray round buddy. Supports 3 states: 'idle', 'happy', 'encourage'.
 */
export default function TodoMascot({
  state = 'idle',
  bubbleText = '',
  onTap,
  className = '',
}) {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (state !== 'idle') {
      setIsBlinking(false);
      return undefined;
    }

    const interval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3400);

    return () => clearInterval(interval);
  }, [state]);

  const activeMessage = bubbleText || (state !== 'idle' ? PHRASES[state] : '');

  const bodyVariants = {
    idle: {
      y: [0, -3, 0],
      rotate: 0,
      scale: 1,
      transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
    },
    happy: {
      y: [0, -18, 0, -12, 0],
      rotate: [0, -4, 4, -2, 0],
      scale: [1, 1.06, 0.96, 1.04, 1],
      transition: { duration: 0.9, repeat: Infinity, repeatDelay: 0.4, ease: 'easeOut' },
    },
    encourage: {
      y: [0, 3, 0, 3, 0],
      rotate: [0, -5, 4, -2, 0],
      scale: 1,
      transition: { duration: 1.4, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' },
    },
  };

  const buddyVariants = {
    idle: {
      y: [0, -2, 0],
      transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 },
    },
    happy: {
      y: [0, -12, 0, -8, 0],
      transition: { duration: 0.9, repeat: Infinity, repeatDelay: 0.4, ease: 'easeOut', delay: 0.1 },
    },
    encourage: {
      rotate: [0, 6, -4, 0],
      transition: { duration: 1.4, repeat: Infinity, repeatDelay: 0.6 },
    },
  };

  const handleClick = () => {
    playPop();
    speakVi(activeMessage || 'Cố lên nào!');
    if (onTap) onTap();
  };

  return (
    <div className={['relative inline-flex flex-col items-end select-none', className].join(' ')}>
      {/* Optional short speech bubble (max 3 Vietnamese words, >=24px) */}
      <AnimatePresence>
        {activeMessage ? (
          <motion.div
            key={activeMessage}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            className="mb-2 bg-white border-2 border-[#00A8FF] border-b-[5px] rounded-2xl px-4 py-1.5 shadow-otsimo-sm"
          >
            <span className="text-[24px] leading-tight font-extrabold text-slate-800 whitespace-nowrap">
              {activeMessage}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={handleClick}
        aria-label="Bạn linh vật Học Cùng Anh"
        className="relative cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]/50 p-1"
      >
        <svg
          width="172"
          height="156"
          viewBox="0 0 172 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Soft ground shadow */}
          <ellipse cx="86" cy="144" rx="68" ry="8" fill="rgba(15, 23, 42, 0.14)" />

          {/* Happy sparkles */}
          {state === 'happy' ? (
            <g>
              <motion.path
                d="M18 46 L21 38 L24 46 L32 49 L24 52 L21 60 L18 52 L10 49 Z"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="1.5"
                animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
              <motion.path
                d="M138 30 L140 24 L142 30 L148 32 L142 34 L140 40 L138 34 L132 32 Z"
                fill="#00A8FF"
                animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
              />
            </g>
          ) : null}

          {/* Main Yellow Rounded Cube Mascot */}
          <motion.g variants={bodyVariants} animate={state} style={{ originX: '72px', originY: '132px' }}>
            {/* Left Arm */}
            <motion.path
              d={state === 'happy' ? 'M26 88 C12 72, 16 58, 25 64' : 'M26 94 C15 98, 14 112, 24 114'}
              stroke="#B45309"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <motion.path
              d={state === 'happy' ? 'M26 88 C12 72, 16 58, 25 64' : 'M26 94 C15 98, 14 112, 24 114'}
              stroke="#FACC15"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Right Arm */}
            <motion.path
              d={state === 'happy' ? 'M116 88 C130 72, 126 58, 117 64' : 'M116 94 C126 98, 126 110, 118 113'}
              stroke="#B45309"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <motion.path
              d={state === 'happy' ? 'M116 88 C130 72, 126 58, 117 64' : 'M116 94 C126 98, 126 110, 118 113'}
              stroke="#FACC15"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Stubby Legs */}
            <rect x="44" y="128" width="16" height="14" rx="7" fill="#EAB308" stroke="#A16207" strokeWidth="3" />
            <rect x="82" y="128" width="16" height="14" rx="7" fill="#EAB308" stroke="#A16207" strokeWidth="3" />

            {/* Rounded Cube Body */}
            <rect
              x="24"
              y="44"
              width="94"
              height="90"
              rx="26"
              fill="#FACC15"
              stroke="#A16207"
              strokeWidth="3.5"
            />
            {/* Bottom 3D Cube Lip Shading */}
            <path
              d="M27 110 C27 125, 34 132, 50 132 H92 C108 132, 115 125, 115 110 V116 C115 128, 106 132, 92 132 H50 C36 132, 27 128, 27 116 Z"
              fill="#EAB308"
            />
            {/* Top Soft Highlight */}
            <rect x="34" y="52" width="44" height="8" rx="4" fill="#FEF08A" opacity="0.7" />

            {/* Rosy Cheeks */}
            <ellipse cx="41" cy="96" rx="7" ry="4.5" fill="#FB7185" opacity="0.55" />
            <ellipse cx="101" cy="96" rx="7" ry="4.5" fill="#FB7185" opacity="0.55" />

            {/* Expressive Eyes */}
            {state === 'happy' ? (
              <g>
                <path d="M44 82 Q52 72 60 82" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
                <path d="M82 82 Q90 72 98 82" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
              </g>
            ) : isBlinking ? (
              <g>
                <line x1="44" y1="81" x2="60" y2="81" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="82" y1="81" x2="98" y2="81" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <ellipse cx="52" cy="80" rx="8.5" ry="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                <circle cx="53" cy="81" r="4.5" fill="#1E293B" />
                <circle cx="55" cy="78.5" r="1.8" fill="#FFFFFF" />

                <ellipse cx="90" cy="80" rx="8.5" ry="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
                <circle cx="89" cy="81" r="4.5" fill="#1E293B" />
                <circle cx="91" cy="78.5" r="1.8" fill="#FFFFFF" />
              </g>
            )}

            {/* Friendly Mouth */}
            {state === 'happy' ? (
              <path
                d="M61 98 Q71 112 81 98 Z"
                fill="#F43F5E"
                stroke="#1E293B"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
            ) : state === 'encourage' ? (
              <path
                d="M62 101 Q71 107 80 100"
                stroke="#1E293B"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              <path
                d="M62 98 Q71 107 80 98"
                stroke="#1E293B"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            )}

            {/* Jaunty Straw Sun Hat */}
            <g transform="rotate(-7 71 42)">
              {/* Hat Crown */}
              <path
                d="M44 38 C44 16, 98 16, 98 38 Z"
                fill="#FDE68A"
                stroke="#92400E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Straw Crown Texture Lines */}
              <path d="M54 27 H88" stroke="#D97706" strokeWidth="1.6" strokeDasharray="4 3" strokeLinecap="round" />
              {/* Hat Ribbon */}
              <path
                d="M44 34 H98 V40 H44 Z"
                fill="#F43F5E"
                stroke="#92400E"
                strokeWidth="2.5"
              />
              {/* Wide Straw Brim */}
              <ellipse
                cx="71"
                cy="41"
                rx="48"
                ry="10"
                fill="#FCD34D"
                stroke="#92400E"
                strokeWidth="3"
              />
              <path
                d="M34 41 Q71 48 108 41"
                stroke="#D97706"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                fill="none"
              />
            </g>
          </motion.g>

          {/* Little Gray Wide-Eyed Buddy in Foreground Right */}
          <motion.g variants={buddyVariants} animate={state}>
            <circle
              cx="134"
              cy="120"
              r="22"
              fill="#CBD5E1"
              stroke="#475569"
              strokeWidth="3"
            />
            <path
              d="M116 128 C122 138, 146 138, 152 128"
              fill="#94A3B8"
              opacity="0.55"
            />
            {/* Oversized Wide Eyes */}
            <circle cx="126" cy="116" r="6.8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
            <circle cx="125" cy="115.5" r="3.2" fill="#0F172A" />
            <circle cx="126.2" cy="114" r="1.2" fill="#FFFFFF" />

            <circle cx="141" cy="116" r="6.8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
            <circle cx="140" cy="115.5" r="3.2" fill="#0F172A" />
            <circle cx="141.2" cy="114" r="1.2" fill="#FFFFFF" />

            {/* Tiny Smile */}
            <path
              d="M130 128 Q133.5 131.5 137 128"
              stroke="#334155"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
          </motion.g>
        </svg>
      </button>
    </div>
  );
}
