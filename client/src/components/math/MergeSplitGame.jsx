import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, RotateCcw, ArrowRight } from 'lucide-react';
import MathItemIcon from './MathItemIcon';
import TactileButton from '../ui/TactileButton';
import ToyTile from '../ui/ToyTile';
import { playClick, playPop, playWhoosh, playBoing, playSuccess, speakVi } from '../../utils/soundEngine';

/**
 * Segmented Todo Math unit rod (e.g., 3 blue segments or 2 orange segments).
 */
function UnitBar({
  value,
  bgColor,
  borderColor,
  labelColor = '#FFFFFF',
  draggable = false,
  onDrag,
  onDragEnd,
  onClick,
  barRef,
  highlighted = false,
  ariaLabel,
}) {
  const unitWidth = 54;
  const totalWidth = Math.max(84, value * unitWidth);

  return (
    <motion.div
      ref={barRef}
      drag={draggable}
      dragSnapToOrigin={draggable}
      dragElastic={0.2}
      dragMomentum={false}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      onClick={onClick}
      whileHover={draggable ? { scale: 1.04 } : undefined}
      whileDrag={draggable ? { scale: 1.07, zIndex: 40 } : undefined}
      role={draggable ? 'button' : undefined}
      tabIndex={draggable ? 0 : undefined}
      aria-label={ariaLabel || `Thanh số ${value}`}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        width: `${totalWidth}px`,
        backgroundColor: bgColor,
        borderColor,
      }}
      className={[
        'relative h-[82px] rounded-2xl border-2 border-b-[6px] flex items-stretch overflow-hidden select-none',
        draggable ? 'cursor-grab active:cursor-grabbing shadow-md' : 'shadow-sm',
        highlighted ? 'ring-4 ring-[#FACC15]' : '',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]',
      ].join(' ')}
    >
      {Array.from({ length: value }, (_, idx) => (
        <div
          key={idx}
          className="flex-1 flex items-center justify-center relative"
          style={{
            borderRight: idx < value - 1 ? '2px solid rgba(255,255,255,0.4)' : 'none',
          }}
        >
          <span className="w-3 h-3 rounded-full bg-white/35" aria-hidden="true" />
        </div>
      ))}
      <span
        style={{ color: labelColor }}
        className="absolute inset-0 flex items-center justify-center text-[28px] font-black drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)] pointer-events-none"
      >
        {value}
      </span>
    </motion.div>
  );
}

/**
 * White square 3D tile for showing equations (e.g., [3] + [2] = [5]).
 */
function EquationSquare({ value, highlight = false }) {
  return (
    <div
      className={[
        'min-w-[74px] min-h-[74px] sm:min-w-[82px] sm:min-h-[82px] px-3 rounded-2xl',
        'border-2 border-b-[6px] flex items-center justify-center text-[32px] font-black tabular-nums',
        highlight
          ? 'bg-[#22C55E] border-[#15803D] text-white'
          : 'bg-white border-slate-300 text-slate-800',
      ].join(' ')}
    >
      {value}
    </div>
  );
}

/**
 * Todo Math style Merge & Split Game ("Gộp & Bớt") on light yellow notebook grid paper.
 */
export default function MergeSplitGame({
  lesson,
  onComplete,
  onMascotChange,
  spotlightTarget,
  syncPayload,
  onEmitSync,
}) {
  const isAdd = lesson?.operation !== 'subtract';
  const leftValue = lesson?.leftValue || 2;
  const rightValue = lesson?.rightValue || 1;
  const startValue = lesson?.startValue || 4;
  const removeValue = lesson?.removeValue || 1;
  const answer = lesson?.answer ?? (isAdd ? leftValue + rightValue : startValue - removeValue);
  const itemType = lesson?.itemType || 'apple';
  const options = lesson?.options || [answer - 1, answer, answer + 1].filter((n) => n >= 0);

  // Addition state
  const [merged, setMerged] = useState(false);
  const leftBarRef = useRef(null);
  const rightBarRef = useRef(null);

  // Subtraction state
  const [crossedIndices, setCrossedIndices] = useState([]);
  const [wrongOptions, setWrongOptions] = useState([]);
  const [shakingOption, setShakingOption] = useState(null);
  const [solvedSubtract, setSolvedSubtract] = useState(false);

  useEffect(() => {
    setMerged(false);
    setCrossedIndices([]);
    setWrongOptions([]);
    setShakingOption(null);
    setSolvedSubtract(false);
    speakVi(lesson?.title || 'Làm toán nào');
  }, [lesson?.id, lesson?.title]);

  useEffect(() => {
    if (!syncPayload || syncPayload.game !== 'merge-split' || syncPayload.lessonId !== lesson?.id) {
      return;
    }
    if (typeof syncPayload.merged === 'boolean') {
      setMerged(syncPayload.merged);
    }
    if (Array.isArray(syncPayload.crossedIndices)) {
      setCrossedIndices(syncPayload.crossedIndices);
    }
    if (typeof syncPayload.solvedSubtract === 'boolean') {
      setSolvedSubtract(syncPayload.solvedSubtract);
    }
  }, [syncPayload, lesson?.id]);

  const triggerMerge = () => {
    if (merged) return;
    playClick();
    setMerged(true);
    if (onEmitSync) {
      onEmitSync({ game: 'merge-split', lessonId: lesson?.id, merged: true });
    }
    if (onMascotChange) onMascotChange('happy');
    setTimeout(() => {
      playSuccess();
      speakVi(`${leftValue} thêm ${rightValue} bằng ${answer}`);
    }, 220);
  };

  const checkBarsTouching = () => {
    if (merged || !leftBarRef.current || !rightBarRef.current) return;
    const rectA = leftBarRef.current.getBoundingClientRect();
    const rectB = rightBarRef.current.getBoundingClientRect();
    const gapAllowance = 20;

    const touches =
      rectA.right >= rectB.left - gapAllowance &&
      rectA.left <= rectB.right + gapAllowance &&
      rectA.bottom >= rectB.top - gapAllowance &&
      rectA.top <= rectB.bottom + gapAllowance;

    if (touches) {
      triggerMerge();
    }
  };

  const handleToggleObject = (idx) => {
    if (solvedSubtract) return;
    const exists = crossedIndices.includes(idx);

    if (exists) {
      playPop();
      const next = crossedIndices.filter((item) => item !== idx);
      setCrossedIndices(next);
      if (onEmitSync) {
        onEmitSync({ game: 'merge-split', lessonId: lesson?.id, crossedIndices: next });
      }
      return;
    }

    if (crossedIndices.length >= removeValue) {
      playBoing();
      speakVi('Đủ rồi nhé!');
      if (onMascotChange) {
        onMascotChange('encourage');
        setTimeout(() => onMascotChange('idle'), 1400);
      }
      return;
    }

    playWhoosh();
    const next = [...crossedIndices, idx];
    setCrossedIndices(next);
    speakVi(`Bớt ${next.length}`);
    if (onEmitSync) {
      onEmitSync({ game: 'merge-split', lessonId: lesson?.id, crossedIndices: next });
    }
  };

  const handleChooseSubtractOption = (val) => {
    if (solvedSubtract) return;

    if (crossedIndices.length < removeValue) {
      playBoing();
      speakVi('Bớt hình trước');
      if (onMascotChange) {
        onMascotChange('encourage');
        setTimeout(() => onMascotChange('idle'), 1400);
      }
      return;
    }

    if (val === answer) {
      playSuccess();
      setSolvedSubtract(true);
      if (onMascotChange) onMascotChange('happy');
      speakVi(`${startValue} bớt ${removeValue} bằng ${answer}`);
      if (onEmitSync) {
        onEmitSync({
          game: 'merge-split',
          lessonId: lesson?.id,
          crossedIndices,
          solvedSubtract: true,
        });
      }
    } else {
      playBoing();
      speakVi('Thử lại nhé!');
      setShakingOption(val);
      setTimeout(() => setShakingOption(null), 450);
      if (!wrongOptions.includes(val)) {
        setWrongOptions((prev) => [...prev, val]);
      }
      if (onMascotChange) {
        onMascotChange('encourage');
        setTimeout(() => onMascotChange('idle'), 1500);
      }
    }
  };

  const handleReset = () => {
    playWhoosh();
    setMerged(false);
    setCrossedIndices([]);
    setWrongOptions([]);
    setSolvedSubtract(false);
    if (onMascotChange) onMascotChange('idle');
    if (onEmitSync) {
      onEmitSync({
        game: 'merge-split',
        lessonId: lesson?.id,
        merged: false,
        crossedIndices: [],
        solvedSubtract: false,
      });
    }
  };

  const isCompleted = isAdd ? merged : solvedSubtract;

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {/* Top Prompt Pill */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="inline-flex items-center px-6 py-2 rounded-full bg-amber-100 border-2 border-[#FACC15]">
          <span className="text-[28px] sm:text-[32px] font-black text-slate-800">
            {lesson?.title || (isAdd ? 'Phép gộp' : 'Phép bớt')}
          </span>
        </div>

        <TactileButton
          variant="blue"
          size="md"
          onClick={() => speakVi(lesson?.title || '')}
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

      {/* Light Yellow Notebook Paper Canvas (#FEF9C3 with #FDE047 grid) */}
      <div className="w-full notebook-grid rounded-[28px] border-4 border-[#FDE047] p-5 sm:p-8 shadow-inner flex flex-col items-center gap-8 min-h-[340px] justify-between">
        {/* Equation Strip with White 3D Square Tiles */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <EquationSquare value={isAdd ? leftValue : startValue} />
          <span className="text-[36px] font-black text-slate-700 px-1">
            {isAdd ? '+' : '−'}
          </span>
          <EquationSquare value={isAdd ? rightValue : removeValue} />
          <span className="text-[36px] font-black text-slate-700 px-1">=</span>
          <EquationSquare
            value={isCompleted ? answer : '?'}
            highlight={isCompleted}
          />
        </div>

        {/* Interactive Stage */}
        {isAdd ? (
          <div className="w-full flex flex-col items-center gap-6 py-2">
            {merged ? (
              <motion.div
                initial={{ scale: 0.85 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="flex items-center p-2 rounded-3xl bg-white/75 border-4 border-[#22C55E] shadow-md"
              >
                <div className="flex items-center gap-0.5">
                  <UnitBar
                    value={leftValue}
                    bgColor="#00A8FF"
                    borderColor="#0077CC"
                    ariaLabel={`Khối ${leftValue}`}
                  />
                  <UnitBar
                    value={rightValue}
                    bgColor="#F97316"
                    borderColor="#C2410C"
                    ariaLabel={`Khối ${rightValue}`}
                  />
                </div>
              </motion.div>
            ) : (
              <>
                <div className="w-full flex flex-wrap items-center justify-center gap-10 sm:gap-16 py-4">
                  <UnitBar
                    barRef={leftBarRef}
                    value={leftValue}
                    bgColor="#00A8FF"
                    borderColor="#0077CC"
                    draggable
                    onDrag={checkBarsTouching}
                    onDragEnd={checkBarsTouching}
                    highlighted={spotlightTarget === 'merge-left'}
                    ariaLabel={`Kéo khối ${leftValue}`}
                  />
                  <UnitBar
                    barRef={rightBarRef}
                    value={rightValue}
                    bgColor="#F97316"
                    borderColor="#C2410C"
                    draggable
                    onDrag={checkBarsTouching}
                    onDragEnd={checkBarsTouching}
                    highlighted={spotlightTarget === 'merge-right'}
                    ariaLabel={`Kéo khối ${rightValue}`}
                  />
                </div>

                {/* Accessible button alternative alongside drag */}
                <TactileButton variant="yellow" size="md" onClick={triggerMerge}>
                  Gộp lại
                </TactileButton>
              </>
            )}
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-7">
            {/* Tap-to-cross-out SVG Objects */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {Array.from({ length: startValue }, (_, idx) => {
                const isCrossed = crossedIndices.includes(idx);
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    onClick={() => handleToggleObject(idx)}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label={isCrossed ? `Bỏ gạch hình ${idx + 1}` : `Bớt hình ${idx + 1}`}
                    aria-pressed={isCrossed}
                    className={[
                      'tactile-3d relative w-[88px] h-[88px] rounded-3xl bg-white border-2 border-b-[6px]',
                      'flex items-center justify-center cursor-pointer',
                      'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]',
                      isCrossed
                        ? 'border-slate-300 opacity-40'
                        : 'border-amber-300 shadow-sm',
                    ].join(' ')}
                  >
                    <MathItemIcon type={itemType} size={56} />
                    {isCrossed ? (
                      <svg
                        viewBox="0 0 88 88"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        aria-hidden="true"
                      >
                        <motion.line
                          x1="16"
                          y1="72"
                          x2="72"
                          y2="16"
                          stroke="#F43F5E"
                          strokeWidth="7"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.22 }}
                        />
                      </svg>
                    ) : null}
                  </motion.button>
                );
              })}
            </div>

            {/* 3D Answer Cards */}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {options.map((opt) => {
                const isWrong = wrongOptions.includes(opt);
                const isRightDone = solvedSubtract && opt === answer;

                return (
                  <motion.div
                    key={opt}
                    animate={
                      shakingOption === opt ? { x: [0, -10, 10, -7, 7, 0] } : { x: 0 }
                    }
                    transition={{ duration: 0.35 }}
                  >
                    <ToyTile
                      theme={isRightDone ? 'green' : 'white'}
                      selected={isRightDone}
                      dimmed={isWrong}
                      highlighted={spotlightTarget === `option-${opt}`}
                      onClick={() => handleChooseSubtractOption(opt)}
                      ariaLabel={`Chọn số ${opt}`}
                    >
                      <span className="text-[32px] font-black leading-none">{opt}</span>
                    </ToyTile>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Next Button when solved */}
      {isCompleted ? (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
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
