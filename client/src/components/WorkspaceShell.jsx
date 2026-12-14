import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Sparkles, Grid2x2 } from 'lucide-react';
import TactileButton from './ui/TactileButton';
import ToyTile from './ui/ToyTile';
import ProgressBar from './ui/ProgressBar';
import WorkspaceCard from './ui/WorkspaceCard';
import TodoMascot from './mascot/TodoMascot';
import CountingGame from './math/CountingGame';
import MergeSplitGame from './math/MergeSplitGame';
import MathSandbox from './math/MathSandbox';
import mathLessonsData from '../data/mathLessons.json';
import { playClick, playBoing, playSuccess, speakVi } from '../utils/soundEngine';

const MODE_LABELS = {
  counting: 'Đếm số',
  'merge-split': 'Gộp & Bớt',
  'math-sandbox': 'Bảng tự do',
  'word-meaning': 'Chạm chữ hiện nghĩa',
  'sentence-builder': 'Xếp câu 3 nhịp',
};

/**
 * Otsimo-styled light workspace shell (#F8FAFC + rounded-[32px] white card)
 * hosting the interactive math mini-games (Counting, Merge/Split, Math Sandbox)
 * and Vietnamese previews.
 */
export default function WorkspaceShell({
  mode,
  soundEnabled,
  onToggleSound,
  onGoHome,
  onSwitchMode,
  spotlightTarget,
  mascotState,
  onMascotStateChange,
  lessonIndex = 0,
  onLessonIndexChange,
  syncPayload,
  onEmitSync,
}) {
  const [returnMathMode, setReturnMathMode] = useState('counting');
  const [sampleStep, setSampleStep] = useState(1);
  const [dimmedWrong, setDimmedWrong] = useState(false);

  useEffect(() => {
    if (mode === 'counting' || mode === 'merge-split') {
      setReturnMathMode(mode);
    }
  }, [mode]);

  const activeMathLessons = useMemo(() => {
    if (mode === 'counting') {
      return mathLessonsData.filter((l) => l.mode === 'counting');
    }
    if (mode === 'merge-split') {
      return mathLessonsData.filter((l) => l.mode === 'merge-split');
    }
    return [];
  }, [mode]);

  const isMathLessonMode = mode === 'counting' || mode === 'merge-split';
  const isMathAnyMode = isMathLessonMode || mode === 'math-sandbox';

  const safeLessonIndex =
    activeMathLessons.length > 0 ? lessonIndex % activeMathLessons.length : 0;
  const currentLesson = activeMathLessons[safeLessonIndex] || null;

  const progressCurrent = isMathLessonMode ? safeLessonIndex + 1 : sampleStep;
  const progressTotal = isMathLessonMode ? activeMathLessons.length : 5;

  const handleAdvanceLesson = () => {
    onMascotStateChange('idle');
    if (activeMathLessons.length === 0) return;
    const nextIdx = (safeLessonIndex + 1) % activeMathLessons.length;
    onLessonIndexChange(nextIdx);
  };

  const handleToggleSandbox = () => {
    if (mode === 'math-sandbox') {
      onSwitchMode(returnMathMode || 'counting');
    } else {
      onSwitchMode('math-sandbox');
    }
  };

  const handleCorrectSample = () => {
    playClick();
    setTimeout(() => playSuccess(), 120);
    speakVi('Giỏi lắm!');
    setDimmedWrong(false);
    setSampleStep((prev) => (prev >= 5 ? 1 : prev + 1));
    onMascotStateChange('happy');
    setTimeout(() => onMascotStateChange('idle'), 2000);
  };

  const handleWrongSample = () => {
    playBoing();
    speakVi('Thử lại nhé!');
    setDimmedWrong(true);
    onMascotStateChange('encourage');
    setTimeout(() => onMascotStateChange('idle'), 1800);
  };

  const modeTitle = MODE_LABELS[mode] || 'Bài học';

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col justify-between">
      {/* Top Bar: Back Button + Otsimo Progress Bar + Sandbox Toggle + Audio Toggle */}
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-8 pt-5 pb-3 flex flex-wrap items-center gap-3 sm:gap-4">
        <TactileButton
          variant="white"
          size="md"
          onClick={onGoHome}
          ariaLabel="Về nhà"
          className="shrink-0"
        >
          <ArrowLeft className="w-7 h-7 text-slate-700" aria-hidden="true" />
          <span className="hidden sm:inline">Về nhà</span>
        </TactileButton>

        <ProgressBar current={progressCurrent} total={progressTotal} className="flex-1 min-w-[180px]" />

        {isMathAnyMode ? (
          <TactileButton
            variant={mode === 'math-sandbox' ? 'blue' : 'yellow'}
            size="md"
            onClick={handleToggleSandbox}
            ariaLabel={mode === 'math-sandbox' ? 'Về bài học' : 'Mở bảng tự do'}
            className="shrink-0"
          >
            <Grid2x2 className="w-6 h-6" aria-hidden="true" />
            <span>{mode === 'math-sandbox' ? 'Về bài học' : 'Bảng tự do'}</span>
          </TactileButton>
        ) : null}

        <TactileButton
          variant={soundEnabled ? 'blue' : 'white'}
          size="md"
          silent={!soundEnabled}
          onClick={onToggleSound}
          ariaLabel={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="w-[64px] px-0 shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-7 h-7" aria-hidden="true" />
          ) : (
            <VolumeX className="w-7 h-7 text-slate-500" aria-hidden="true" />
          )}
        </TactileButton>
      </header>

      {/* Main White Rounded Workspace Card */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-4 flex-1 flex items-center">
        <WorkspaceCard className="flex flex-col items-center">
          {mode === 'counting' && currentLesson ? (
            <CountingGame
              lesson={currentLesson}
              onComplete={handleAdvanceLesson}
              onMascotChange={onMascotStateChange}
              spotlightTarget={spotlightTarget}
              syncPayload={syncPayload}
              onEmitSync={onEmitSync}
            />
          ) : null}

          {mode === 'merge-split' && currentLesson ? (
            <MergeSplitGame
              lesson={currentLesson}
              onComplete={handleAdvanceLesson}
              onMascotChange={onMascotStateChange}
              spotlightTarget={spotlightTarget}
              syncPayload={syncPayload}
              onEmitSync={onEmitSync}
            />
          ) : null}

          {mode === 'math-sandbox' ? (
            <MathSandbox syncPayload={syncPayload} onEmitSync={onEmitSync} />
          ) : null}

          {!isMathAnyMode ? (
            <div className="w-full flex flex-col items-center text-center gap-8">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#E0F2FE] text-[#00A8FF] text-[24px] font-black">
                  {modeTitle}
                </span>

                <TactileButton
                  variant="blue"
                  size="md"
                  onClick={() => speakVi(modeTitle)}
                  ariaLabel={`Nghe đọc ${modeTitle}`}
                  className="rounded-full w-[60px] h-[60px] px-0"
                >
                  <Volume2 className="w-7 h-7" aria-hidden="true" />
                </TactileButton>
              </div>

              <div className="w-full max-w-xl bg-[#F8FAFC] border-2 border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col items-center gap-6">
                <div className="flex flex-wrap items-center justify-center gap-5">
                  <ToyTile
                    theme="green"
                    label="Đúng rồi"
                    highlighted={spotlightTarget === 'sample-correct'}
                    onClick={handleCorrectSample}
                  >
                    <Sparkles className="w-9 h-9 text-[#15803D]" aria-hidden="true" />
                  </ToyTile>

                  <ToyTile
                    theme="yellow"
                    label="Thử chạm"
                    dimmed={dimmedWrong}
                    onClick={handleWrongSample}
                  >
                    <span className="text-[32px] font-black leading-none text-amber-900">?</span>
                  </ToyTile>
                </div>
              </div>
            </div>
          ) : null}
        </WorkspaceCard>
      </main>

      {/* Bottom Corner Mascot */}
      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-8 pb-4 flex justify-end">
        <TodoMascot
          state={mascotState}
          onTap={() => {
            onMascotStateChange('happy');
            setTimeout(() => onMascotStateChange('idle'), 1600);
          }}
        />
      </footer>
    </div>
  );
}
