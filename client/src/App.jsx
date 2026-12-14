import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import HomeScreen from './components/HomeScreen';
import WorkspaceShell from './components/WorkspaceShell';
import RoomConnectModal from './components/RoomConnectModal';
import { setSoundEnabled, playSuccess, speakVi } from './utils/soundEngine';
import { connectToRoom, getSocket } from './utils/socket';

export default function App() {
  const [activeMode, setActiveMode] = useState(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [roomCode, setRoomCode] = useState('1234');
  const [role, setRole] = useState('student');
  const [connected, setConnected] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [mascotState, setMascotState] = useState('idle');
  const [spotlightTarget, setSpotlightTarget] = useState(null);
  const [syncPayload, setSyncPayload] = useState(null);

  useEffect(() => {
    setSoundEnabled(isSoundOn);
  }, [isSoundOn]);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onChangeLesson = (payload) => {
      if (payload?.mode !== undefined) {
        setActiveMode(payload.mode);
      }
      if (typeof payload?.lessonIndex === 'number') {
        setLessonIndex(payload.lessonIndex);
      }
    };
    const onDragItem = (payload) => {
      setSyncPayload(payload?.payload || payload);
    };
    const onSpotlightHint = (payload) => {
      setSpotlightTarget(payload?.targetId || null);
      setTimeout(() => setSpotlightTarget(null), 3500);
    };
    const onPraise = (payload) => {
      playSuccess();
      speakVi(payload?.phrase || 'Giỏi lắm!');
      setMascotState('happy');
      setTimeout(() => setMascotState('idle'), 2200);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('sync:change-lesson', onChangeLesson);
    socket.on('sync:drag-item', onDragItem);
    socket.on('tutor:spotlight-hint', onSpotlightHint);
    socket.on('tutor:praise', onPraise);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('sync:change-lesson', onChangeLesson);
      socket.off('sync:drag-item', onDragItem);
      socket.off('tutor:spotlight-hint', onSpotlightHint);
      socket.off('tutor:praise', onPraise);
    };
  }, []);

  const handleToggleSound = () => {
    setIsSoundOn((prev) => !prev);
  };

  const handleSelectMode = (modeId) => {
    setActiveMode(modeId);
    setLessonIndex(0);
    setSyncPayload(null);
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('sync:change-lesson', { roomCode, mode: modeId, lessonIndex: 0 });
    }
  };

  const handleSwitchMode = (modeId) => {
    setActiveMode(modeId);
    setSyncPayload(null);
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('sync:change-lesson', { roomCode, mode: modeId, lessonIndex });
    }
  };

  const handleLessonIndexChange = (nextIndex) => {
    setLessonIndex(nextIndex);
    setSyncPayload(null);
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('sync:change-lesson', { roomCode, mode: activeMode, lessonIndex: nextIndex });
    }
  };

  const handleEmitSync = (payload) => {
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('sync:drag-item', { roomCode, payload });
    }
  };

  const handleGoHome = () => {
    setActiveMode(null);
    setLessonIndex(0);
    setSyncPayload(null);
    setMascotState('idle');
    const socket = getSocket();
    if (socket.connected) {
      socket.emit('sync:change-lesson', { roomCode, mode: null, lessonIndex: 0 });
    }
  };

  const handleConnectRoom = async (nextCode, nextRole) => {
    setRoomCode(nextCode);
    setRole(nextRole);
    const res = await connectToRoom(nextCode, nextRole);
    if (res?.ok) {
      setConnected(true);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {activeMode ? (
        <WorkspaceShell
          mode={activeMode}
          soundEnabled={isSoundOn}
          onToggleSound={handleToggleSound}
          onGoHome={handleGoHome}
          onSwitchMode={handleSwitchMode}
          spotlightTarget={spotlightTarget}
          mascotState={mascotState}
          onMascotStateChange={setMascotState}
          lessonIndex={lessonIndex}
          onLessonIndexChange={handleLessonIndexChange}
          syncPayload={syncPayload}
          onEmitSync={handleEmitSync}
        />
      ) : (
        <HomeScreen
          onSelectMode={handleSelectMode}
          soundEnabled={isSoundOn}
          onToggleSound={handleToggleSound}
          roomCode={roomCode}
          connected={connected}
          onOpenRoomModal={() => setRoomModalOpen(true)}
        />
      )}

      <RoomConnectModal
        isOpen={roomModalOpen}
        initialCode={roomCode}
        initialRole={role}
        onClose={() => setRoomModalOpen(false)}
        onConnect={handleConnectRoom}
      />
    </MotionConfig>
  );
}
