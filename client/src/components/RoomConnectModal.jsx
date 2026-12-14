import React, { useState } from 'react';
import { X, Wifi } from 'lucide-react';
import TactileButton from './ui/TactileButton';

export default function RoomConnectModal({
  isOpen,
  initialCode = '1234',
  initialRole = 'student',
  onClose,
  onConnect,
}) {
  const [code, setCode] = useState(initialCode);
  const [role, setRole] = useState(initialRole);
  const [connecting, setConnecting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = code.replace(/\D/g, '').slice(0, 4) || '1234';
    setConnecting(true);
    try {
      await onConnect(cleaned, role);
      onClose();
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div className="bg-white rounded-[32px] shadow-otsimo border-2 border-sky-100 w-full max-w-md p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#00A8FF] flex items-center justify-center">
              <Wifi className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 id="room-modal-title" className="text-[24px] font-black text-slate-800">
              Vào phòng học
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00A8FF]/50"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="room-code-input" className="block text-[18px] font-bold text-slate-700 mb-2">
              Mã phòng (4 số)
            </label>
            <input
              id="room-code-input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-full text-center tracking-[0.4em] text-[32px] font-black text-slate-800 bg-slate-50 border-2 border-slate-300 rounded-2xl py-3 focus:outline-none focus:border-[#00A8FF] focus:ring-4 focus:ring-[#00A8FF]/20"
              placeholder="1234"
            />
          </div>

          <div>
            <span className="block text-[18px] font-bold text-slate-700 mb-2">Vai trò</span>
            <div className="grid grid-cols-2 gap-3">
              <TactileButton
                type="button"
                variant={role === 'student' ? 'blue' : 'white'}
                size="sm"
                onClick={() => setRole('student')}
              >
                Bé học
              </TactileButton>
              <TactileButton
                type="button"
                variant={role === 'tutor' ? 'yellow' : 'white'}
                size="sm"
                onClick={() => setRole('tutor')}
              >
                Anh dạy
              </TactileButton>
            </div>
          </div>

          <TactileButton
            type="submit"
            variant="green"
            size="md"
            disabled={connecting}
            className="w-full"
          >
            {connecting ? 'Đang nối...' : 'Kết nối'}
          </TactileButton>
        </form>
      </div>
    </div>
  );
}
