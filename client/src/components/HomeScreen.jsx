import React, { useState } from 'react';
import { Volume2, VolumeX, Wifi } from 'lucide-react';
import TvModeCard from './ui/TvModeCard';
import TactileButton from './ui/TactileButton';
import TodoMascot from './mascot/TodoMascot';

const TV_MODES = [
  {
    id: 'counting',
    title: 'Đếm số',
    variant: 'counting',
    leafPosition: 'right',
  },
  {
    id: 'merge-split',
    title: 'Gộp & Bớt',
    variant: 'merge-split',
    leafPosition: 'right',
  },
  {
    id: 'word-meaning',
    title: 'Chạm chữ hiện nghĩa',
    variant: 'word-meaning',
    leafPosition: 'left',
  },
  {
    id: 'sentence-builder',
    title: 'Xếp câu 3 nhịp',
    variant: 'sentence-builder',
    leafPosition: 'left',
  },
];

export default function HomeScreen({
  onSelectMode,
  soundEnabled,
  onToggleSound,
  roomCode,
  connected,
  onOpenRoomModal,
}) {
  const [mascotState, setMascotState] = useState('idle');

  const handleMascotTap = () => {
    setMascotState('happy');
    setTimeout(() => setMascotState('idle'), 1800);
  };

  return (
    <div className="min-h-dvh bg-[#4DB68D] relative overflow-x-hidden flex flex-col justify-between">
      {/* Calming Todo Math subtle horizon hills (non-distracting low contrast) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -bottom-24 -left-20 w-[420px] h-[220px] rounded-[100%] bg-[#43A880]/55" />
        <div className="absolute -bottom-28 right-[-80px] w-[500px] h-[250px] rounded-[100%] bg-[#43A880]/45" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 pb-2 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-3 bg-white/95 border-2 border-[#359470] border-b-[5px] rounded-full px-5 py-2 shadow-sm">
          <span
            aria-hidden="true"
            className="w-4 h-4 rounded-full bg-[#FACC15] border-2 border-[#CA8A04]"
          />
          <h1 className="text-[24px] sm:text-[26px] font-black text-slate-800 leading-none">
            Học Cùng Anh
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <TactileButton
            variant="white"
            size="sm"
            onClick={onOpenRoomModal}
            ariaLabel={`Phòng học ${roomCode}`}
            className="px-4"
          >
            <Wifi
              className={['w-5 h-5', connected ? 'text-[#22C55E]' : 'text-slate-400'].join(' ')}
              aria-hidden="true"
            />
            <span className="text-[18px] font-extrabold text-slate-700 tabular-nums">
              {roomCode}
            </span>
          </TactileButton>

          <TactileButton
            variant={soundEnabled ? 'yellow' : 'white'}
            size="sm"
            silent={!soundEnabled}
            onClick={onToggleSound}
            ariaLabel={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="w-12 px-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-6 h-6 text-slate-900" aria-hidden="true" />
            ) : (
              <VolumeX className="w-6 h-6 text-slate-500" aria-hidden="true" />
            )}
          </TactileButton>
        </div>
      </header>

      {/* Main 4 Todo Math TV Cards Stage */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 flex-1 flex items-center justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 w-full items-end">
          {TV_MODES.map((mode) => (
            <TvModeCard
              key={mode.id}
              title={mode.title}
              variant={mode.variant}
              leafPosition={mode.leafPosition}
              onSelect={() => onSelectMode(mode.id)}
            />
          ))}
        </div>
      </main>

      {/* Bottom Corner Mascot */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pb-4 flex justify-end">
        <TodoMascot state={mascotState} onTap={handleMascotTap} />
      </footer>
    </div>
  );
}
