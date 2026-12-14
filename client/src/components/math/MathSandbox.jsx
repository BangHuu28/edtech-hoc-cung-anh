import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import MathItemIcon, {
  MATH_ITEM_META,
  NUMBER_BAR_COLORS,
  NUMBER_WORDS_VI,
} from './MathItemIcon';
import TactileButton from '../ui/TactileButton';
import { playClick, playPop, playWhoosh, speakVi } from '../../utils/soundEngine';

const OPERATORS = [
  { value: '+', speak: 'Cộng' },
  { value: '-', speak: 'Trừ' },
  { value: '=', speak: 'Bằng' },
];

const ITEM_TYPES = ['apple', 'star', 'candy', 'car'];

function createUniqueId() {
  return `sb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Interactive Tutor Whiteboard ("Bảng tự do") with white grid paper:
 * Lets the tutor/student freely place and drag 1-10 number bars, SVG objects,
 * and +, -, = tiles with mouse or touch, synced in real time via Socket.io.
 */
export default function MathSandbox({ syncPayload, onEmitSync }) {
  const [boardItems, setBoardItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const boardRef = useRef(null);
  const dragStateRef = useRef(null);
  const latestItemsRef = useRef([]);

  // Receive remote sandbox state via Socket.io
  useEffect(() => {
    if (!syncPayload || syncPayload.game !== 'math-sandbox') return;
    if (Array.isArray(syncPayload.items)) {
      latestItemsRef.current = syncPayload.items;
      setBoardItems(syncPayload.items);
    }
  }, [syncPayload]);

  const broadcastItems = (nextItems) => {
    if (onEmitSync) {
      onEmitSync({
        game: 'math-sandbox',
        items: nextItems,
      });
    }
  };

  const spawnItem = (kind, value, speakText) => {
    playPop();
    if (speakText) speakVi(speakText);

    const index = latestItemsRef.current.length;
    const xPct = 10 + ((index * 13) % 62);
    const yPct = 14 + ((index * 16) % 58);

    const newItem = {
      id: createUniqueId(),
      kind,
      value,
      xPct,
      yPct,
    };

    const next = [...latestItemsRef.current, newItem];
    latestItemsRef.current = next;
    setBoardItems(next);
    setSelectedId(newItem.id);
    broadcastItems(next);
  };

  const removeItem = (id) => {
    playWhoosh();
    const next = latestItemsRef.current.filter((item) => item.id !== id);
    latestItemsRef.current = next;
    setBoardItems(next);
    if (selectedId === id) setSelectedId(null);
    broadcastItems(next);
  };

  const clearBoard = () => {
    playWhoosh();
    latestItemsRef.current = [];
    setBoardItems([]);
    setSelectedId(null);
    broadcastItems([]);
  };

  const handlePointerDown = (item, event) => {
    // Ignore clicks on the small delete badge
    if (event.target.closest('[data-delete-btn="true"]')) return;
    if (!boardRef.current) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const boardRect = boardRef.current.getBoundingClientRect();

    dragStateRef.current = {
      id: item.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originXPct: item.xPct,
      originYPct: item.yPct,
      boardWidth: boardRect.width,
      boardHeight: boardRect.height,
      moved: false,
    };
    setSelectedId(item.id);
  };

  const handlePointerMove = (item, event) => {
    const drag = dragStateRef.current;
    if (!drag || drag.id !== item.id) return;

    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;

    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }

    const dxPct = (dx / Math.max(1, drag.boardWidth)) * 100;
    const dyPct = (dy / Math.max(1, drag.boardHeight)) * 100;

    const nextXPct = Math.min(86, Math.max(2, drag.originXPct + dxPct));
    const nextYPct = Math.min(82, Math.max(2, drag.originYPct + dyPct));

    const next = latestItemsRef.current.map((entry) =>
      entry.id === item.id ? { ...entry, xPct: nextXPct, yPct: nextYPct } : entry
    );
    latestItemsRef.current = next;
    setBoardItems(next);
  };

  const handlePointerUp = (item, event) => {
    const drag = dragStateRef.current;
    if (!drag || drag.id !== item.id) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (drag.moved) {
      playClick();
      broadcastItems(latestItemsRef.current);
    } else {
      playPop();
      if (item.kind === 'bar') {
        speakVi(NUMBER_WORDS_VI[item.value - 1] || String(item.value));
      } else if (item.kind === 'operator') {
        const op = OPERATORS.find((o) => o.value === item.value);
        speakVi(op?.speak || item.value);
      } else {
        speakVi(MATH_ITEM_META[item.value]?.label || '');
      }
    }

    dragStateRef.current = null;
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center px-5 py-2 rounded-full bg-[#E0F2FE] border-2 border-[#00A8FF]/30">
          <span className="text-[26px] font-black text-slate-800">Bảng tự do</span>
        </div>

        <TactileButton
          variant="coral"
          size="md"
          silent
          onClick={clearBoard}
          disabled={boardItems.length === 0}
        >
          <Trash2 className="w-6 h-6" aria-hidden="true" />
          <span>Xóa bảng</span>
        </TactileButton>
      </div>

      {/* White Grid Canvas */}
      <div
        ref={boardRef}
        className="relative w-full min-h-[340px] sm:min-h-[400px] rounded-[28px] border-4 border-sky-200 bg-white shadow-inner overflow-hidden select-none touch-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(186, 230, 253, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(186, 230, 253, 0.55) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        {boardItems.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-6 text-center">
            <span className="text-[24px] font-extrabold text-slate-400">
              Chạm khối bên dưới
            </span>
          </div>
        ) : null}

        {boardItems.map((item) => {
          const isSelected = selectedId === item.id;
          const barPalette = NUMBER_BAR_COLORS[item.value] || NUMBER_BAR_COLORS[1];

          return (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(item, e)}
              onPointerMove={(e) => handlePointerMove(item, e)}
              onPointerUp={(e) => handlePointerUp(item, e)}
              style={{
                left: `${item.xPct}%`,
                top: `${item.yPct}%`,
              }}
              className={[
                'absolute cursor-grab active:cursor-grabbing touch-none',
                isSelected ? 'z-30' : 'z-20',
              ].join(' ')}
            >
              <div className="relative group">
                {item.kind === 'bar' ? (
                  <div
                    style={{
                      width: `${Math.max(80, item.value * 36)}px`,
                      backgroundColor: barPalette.bg,
                      borderColor: barPalette.border,
                      color: barPalette.text,
                    }}
                    className={[
                      'h-[80px] rounded-2xl border-2 border-b-[6px] flex items-stretch overflow-hidden shadow-md',
                      isSelected ? 'ring-4 ring-[#00A8FF]/45' : '',
                    ].join(' ')}
                  >
                    {Array.from({ length: item.value }, (_, i) => (
                      <div
                        key={i}
                        className="flex-1 flex items-center justify-center"
                        style={{
                          borderRight:
                            i < item.value - 1 ? `2px solid ${barPalette.divider}` : 'none',
                        }}
                      />
                    ))}
                    <span className="absolute inset-0 flex items-center justify-center text-[24px] font-black drop-shadow-sm pointer-events-none">
                      {item.value}
                    </span>
                  </div>
                ) : null}

                {item.kind === 'operator' ? (
                  <div
                    className={[
                      'w-[80px] h-[80px] rounded-2xl bg-white border-2 border-b-[6px] border-[#00A8FF]',
                      'flex items-center justify-center text-[36px] font-black text-[#0077CC] shadow-md',
                      isSelected ? 'ring-4 ring-[#FACC15]' : '',
                    ].join(' ')}
                  >
                    {item.value}
                  </div>
                ) : null}

                {item.kind === 'item' ? (
                  <div
                    className={[
                      'w-[80px] h-[80px] rounded-2xl bg-amber-50 border-2 border-b-[6px] border-amber-300',
                      'flex items-center justify-center shadow-md',
                      isSelected ? 'ring-4 ring-[#00A8FF]/45' : '',
                    ].join(' ')}
                  >
                    <MathItemIcon type={item.value} size={52} />
                  </div>
                ) : null}

                {/* Delete button when selected or hovered */}
                <button
                  type="button"
                  data-delete-btn="true"
                  onClick={() => removeItem(item.id)}
                  aria-label="Xóa khối"
                  className={[
                    'absolute -top-3 -right-3 w-7 h-7 rounded-full bg-[#F43F5E] border-2 border-white text-white',
                    'flex items-center justify-center shadow-sm transition-opacity',
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                  ].join(' ')}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Palette Dock: 1-10 Number Bars + Items + Operators */}
      <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-4 flex flex-col gap-4">
        {/* 1-10 Unit Rods */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) => {
            const palette = NUMBER_BAR_COLORS[num];
            return (
              <button
                key={num}
                type="button"
                onClick={() => spawnItem('bar', num, NUMBER_WORDS_VI[num - 1])}
                style={{
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                  color: palette.text,
                }}
                aria-label={`Thêm khối số ${num}`}
                className="tactile-3d min-w-[54px] h-[54px] px-3 rounded-2xl border-2 border-b-[5px] text-[24px] font-black cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]"
              >
                {num}
              </button>
            );
          })}
        </div>

        {/* Objects & +, -, = Operators */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 border-t border-slate-200/80">
          {ITEM_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => spawnItem('item', type, MATH_ITEM_META[type]?.label)}
              aria-label={`Thêm ${MATH_ITEM_META[type]?.label}`}
              className="tactile-3d w-[80px] h-[80px] rounded-2xl bg-white border-2 border-b-[6px] border-amber-300 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]"
            >
              <MathItemIcon type={type} size={48} />
            </button>
          ))}

          <div className="w-px h-12 bg-slate-300 mx-1 hidden sm:block" aria-hidden="true" />

          {OPERATORS.map((op) => (
            <button
              key={op.value}
              type="button"
              onClick={() => spawnItem('operator', op.value, op.speak)}
              aria-label={`Thêm dấu ${op.speak}`}
              className="tactile-3d w-[80px] h-[80px] rounded-2xl bg-[#E0F2FE] border-2 border-b-[6px] border-[#00A8FF] flex items-center justify-center text-[34px] font-black text-[#0077CC] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]"
            >
              {op.value}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
