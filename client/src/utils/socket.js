import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || '';

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  return socketInstance;
}

export function connectToRoom(roomCode, role = 'student') {
  const socket = getSocket();
  if (!socket.connected) {
    socket.connect();
  }
  return new Promise((resolve) => {
    socket.emit('room:join', { roomCode, role }, (response) => {
      resolve(response || { ok: true, roomCode, role });
    });
  });
}
