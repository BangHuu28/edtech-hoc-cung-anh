import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, RotateCcw, ArrowRight } from 'lucide-react';
import MathItemIcon, { NUMBER_WORDS_VI } from './MathItemIcon';
import TactileButton from '../ui/TactileButton';
import { playPop, playWhoosh, playSuccess, speakVi } from '../../utils/soundEngine';

/**
 * Todo Math style Ten-Frame Counting Game ("Đếm số"):
 * - Left: Rounded wooden tray with SVG objects
 * - Center: Recessed plastic 5- or 10-slot Ten-Frame
 * - Right: 3D Number cards lighting up as items are placed
 */
export default function CountingGame({
  lesson,
  onComplete,
  onMascotChange,
  spotlightTarget,
  syncPayload,
  onEmitSync,
}) {
  const frameSize = lesson?.frameSize === 10 ? 10 : 5;
  const targetNumber = Math.min(frameSize, Math.max(1, lesson?.targetNumber || 3));
  const itemType = lesson?.itemType || 'apple';
  const trayTotal = Math.min(frameSize, targetNumber + 2);

  // slots[i] stores the tray item id occupying that cell, or null
  const [slots, setSlots] = useState(() => Array(frameSize).fill(null));
  const [completed, setCompleted] = useState(false);

  const frameRef = useRef(null);
  const slotRefs = useRef([]);

  // Reset state whenever lesson changes
  useEffect(() => {
    setSlots(Array(frameSize).fill(null));
    setCompleted(false);
    speakVi(lesson?.title || `Đếm ${targetNumber}`);
  }, [lesson?.id, frameSize, targetNumber, lesson?.title]);

  // Apply incoming Socket.io drag/placement sync
  useEffect(() => {
    if (!syncPayload || syncPayload.game !== 'counting' || syncPayload.lessonId !== lesson?.id) {
      return;
    }
    if (Array.isArray(syncPayload.slots) && syncPayload.slots.length === frameSize) {
      setSlots(syncPayload.slots);
      const count = syncPayload.slots.filter(Boolean).length;
      setCompleted(count >= targetNumber);
    }
  }, [syncPayload, lesson?.id, frameSize, targetNumber]);

  const placedIds = new Set(slots.filter(Boolean));
  const trayItems = Array.from({ length: trayTotal }, (_, idx) => `item-${idx}`).filter(
    (id) => !placedIds.has(id)
  );
  const currentCount = placedIds.size;

  const commitSlots = (nextSlots, actionType, spokenCount) => {
    setSlots(nextSlots);
    if (onEmitSync) {
      onEmitSync({
        game: 'counting',
        lessonId: lesson?.id,
        slots: nextSlots,
      });
    }

    if (actionType === 'add') {
      playPop();
      const word = NUMBER_WORDS_VI[spokenCount - 1] || String(spokenCount);

      if (spokenCount === targetNumber) {
        setCompleted(true);
        if (onMascotChange) onMascotChange('happy');
        speakVi(`${word}! Giỏi lắm!`);
        setTimeout(() => {
          playSuccess();
        }, 280);
      } else {
        speakVi(word);
      }
    } else if (actionType === 'remove') {
      playWhoosh();
      setCompleted(false);
    }
  };

  const placeItemInSlot = (itemId, preferredSlotIdx = null) => {
    if (completed || placedIds.has(itemId)) return;

    let targetIdx = preferredSlotIdx;
    if (targetIdx === null || targetIdx < 0 || targetIdx >= frameSize || slots[targetIdx] !== null) {
      targetIdx = slots.findIndex((cell) => cell === null);
    }
    if (targetIdx === -1) return;

    const nextSlots = [...slots];
    nextSlots[targetIdx] = itemId;
    const nextCount = nextSlots.filter(Boolean).length;
    commitSlots(nextSlots, 'add', nextCount);
  };

  const handleRemoveSlot = (slotIdx) => {
    if (completed || !slots[slotIdx]) return;
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    commitSlots(nextSlots, 'remove', 0);
  };

  const handleDragEnd = (itemId, _event, info) => {
    if (completed) return;

    const dropX = info.point.x;
    const dropY = info.point.y;

    // 1. Check direct hit on any empty slot
    let matchedSlot = -1;
    for (let i = 0; i < frameSize; i += 1) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const padding = 14;
      if (
        dropX >= rect.left - padding &&
        dropX <= rect.right + padding &&
        dropY >= rect.top - padding &&
        dropY <= rect.bottom + padding
      ) {
        matchedSlot = i;
        break;
      }
    }

    if (matchedSlot !== -1) {
      placeItemInSlot(itemId, matchedSlot);
      return;
    }

    // 2. Fallback: dropped anywhere inside the Ten-Frame tray
    if (frameRef.current) {
      const frameRect = frameRef.current.getBoundingClientRect();
      const margin = 20;
      if (
        dropX >= frameRect.left - margin &&
        dropX <= frameRect.right + margin &&
        dropY >= frameRect.top - margin &&
        dropY <= frameRect.bottom + margin
      ) {
        placeItemInSlot(itemId, null);
      }
    }
  };

  const handleReset = () => {
    playWhoosh();
    const empty = Array(frameSize).fill(null);
    setSlots(empty);
    setCompleted(false);
    if (onMascotChange) onMascotChange('idle');
    if (onEmitSync) {
      onEmitSync({ game: 'counting', lessonId: lesson?.id, slots: empty });
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {/* Top Prompt Pill (max 3 short Vietnamese words, >= 24px) */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-[#E0F2FE] border-2 border-[#00A8FF]/30">
          <span className="text-[28px] sm:text-[32px] font-black text-slate-800">
            {lesson?.title || `Đếm ${targetNumber}`}
          </span>
        </div>

        <TactileButton
          variant="blue"
          size="md"
          onClick={() => speakVi(lesson?.title || `Đếm ${targetNumber}`)}
          ariaLabel="Nghe đề bài"
          className="rounded-full w-[64px] h-[64px] px-0"
        >
          <Volume2 className="w-7 h-7" aria-hidden="true" />
        </TactileButton>

        <TactileButton
          variant="white"
          size="md"
          silent
          onClick={handleReset}
          ariaLabel="Làm lại"
          className="rounded-full w-[64px] h-[64px] px-0"
        >
          <RotateCcw className="w-6 h-6 text-slate-600" aria-hidden="true" />
        </TactileButton>
      </div>

      {/* Main 3-Zone Todo Math Stage: Wooden Tray | Recessed Ten-Frame | Number Cards */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* LEFT: Rounded Wooden Tray */}
        <div className="lg:col-span-3 flex flex-col items-center">
          <div
            className={[
              'w-full min-h-[140px] lg:min-h-[260px] rounded-[28px] p-4',
              'bg-[#FEF3C7] border-4 border-[#92400E] border-b-[10px] shadow-md',
              'flex flex-wrap items-center justify-center gap-3 content-center',
              spotlightTarget === 'tray-item' ? 'ring-4 ring-[#FACC15]' : '',
            ].join(' ')}
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(146,64,14,0.04) 0px, rgba(146,64,14,0.04) 2px, transparent 2px, transparent 10px)',
            }}
          >
            {trayItems.length === 0 ? (
              <span className="text-[24px] font-extrabold text-amber-800/50">Trống</span>
            ) : (
              trayItems.map((itemId) => (
                <motion.button
                  key={itemId}
                  type="button"
                  drag={!completed}
                  dragSnapToOrigin
                  dragElastic={0.15}
                  dragMomentum={false}
                  whileHover={completed ? undefined : { scale: 1.08 }}
                  whileDrag={{ scale: 1.15, zIndex: 40 }}
                  whileTap={completed ? undefined : { scale: 0.95 }}
                  onDragEnd={(event, info) => handleDragEnd(itemId, event, info)}
                  onClick={() => placeItemInSlot(itemId, null)}
                  aria-label={`Chọn ${lesson?.itemLabel || 'đồ vật'}`}
                  className={[
                    'w-[82px] h-[82px] rounded-2xl bg-white/95 border-2 border-b-[6px] border-amber-300',
                    'flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing',
                    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]',
                    completed ? 'opacity-50 cursor-default' : '',
                  ].join(' ')}
                >
                  <MathItemIcon type={itemType} size={54} />
                </motion.button>
              ))
            )}
          </div>
        </div>

        {/* CENTER: Recessed Ten-Frame Tray */}
        <div className="lg:col-span-6 flex flex-col items-center w-full overflow-x-auto py-1">
          <div
            ref={frameRef}
            className={[
              'w-full min-w-[448px] max-w-[520px] rounded-[30px] p-4 sm:p-5',
              'bg-slate-200/85 border-4 border-slate-300 border-b-[8px] shadow-inner',
              spotlightTarget === 'ten-frame' ? 'ring-4 ring-[#FACC15]' : '',
            ].join(' ')}
          >
            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {slots.map((occupantId, idx) => {
                const isFilled = Boolean(occupantId);
                return (
                  <button
                    key={idx}
                    ref={(el) => {
                      slotRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => {
                      if (isFilled) {
                        handleRemoveSlot(idx);
                      } else if (trayItems[0]) {
                        placeItemInSlot(trayItems[0], idx);
                      }
                    }}
                    aria-label={isFilled ? `Ô ${idx + 1} có vật` : `Ô trống ${idx + 1}`}
                    className={[
                      'min-w-[80px] min-h-[80px] sm:min-h-[88px] w-full aspect-square',
                      'rounded-2xl flex items-center justify-center transition-colors',
                      'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]',
                      isFilled
                        ? 'bg-white border-2 border-b-[5px] border-[#00A8FF] shadow-sm cursor-pointer'
                        : 'bg-slate-100 inner-slot-shadow border-2 border-slate-300/80 hover:border-[#00A8FF]/60',
                    ].join(' ')}
                  >
                    {isFilled ? (
                      <motion.div
                        initial={{ scale: 0.5, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      >
                        <MathItemIcon type={itemType} size={52} />
                      </motion.div>
                    ) : (
                      <span className="w-3 h-3 rounded-full bg-slate-300/70" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Interactive Number Cards */}
        <div className="lg:col-span-3 flex flex-col items-center">
          <div
            className={[
              'grid gap-3',
              frameSize === 10 ? 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-2' : 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-2',
            ].join(' ')}
          >
            {Array.from({ length: frameSize }, (_, idx) => idx + 1).map((num) => {
              const isCurrent = num === currentCount;
              const isPassed = num < currentCount;
              const isDoneTarget = completed && num === targetNumber;

              let tileClasses = 'bg-white border-slate-300 text-slate-400';
              if (isDoneTarget) {
                tileClasses =
                  'bg-[#22C55E] border-[#15803D] text-white ring-4 ring-[#22C55E]/35 scale-105';
              } else if (isCurrent) {
                tileClasses =
                  'bg-[#FACC15] border-[#CA8A04] text-slate-900 ring-4 ring-[#FACC15]/45 scale-105';
              } else if (isPassed) {
                tileClasses = 'bg-[#E0F2FE] border-[#00A8FF] text-[#0369A1]';
              }

              return (
                <motion.button
                  key={num}
                  type="button"
                  onClick={() => {
                    playPop();
                    speakVi(NUMBER_WORDS_VI[num - 1] || String(num));
                  }}
                  animate={isCurrent || isDoneTarget ? { scale: 1.08 } : { scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className={[
                    'tactile-3d min-w-[80px] min-h-[80px] rounded-2xl',
                    'border-2 border-b-[6px] flex items-center justify-center',
                    'text-[28px] sm:text-[32px] font-black tabular-nums cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]',
                    tileClasses,
                  ].join(' ')}
                  aria-label={`Số ${num}`}
                >
                  {num}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Completion Next Action */}
      {completed ? (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="pt-2"
        >
          <TactileButton variant="green" size="lg" onClick={onComplete}>
            <span>Tiếp theo</span>
            <ArrowRight className="w-7 h-7" aria-hidden="true" />
          </TactileButton>
        </motion.div>
      ) : null}
    </div>
  );
}
