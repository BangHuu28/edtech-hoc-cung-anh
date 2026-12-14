import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import multer from 'multer';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

const uploadsDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
const customLessonsPath = path.join(dataDir, 'custom_lessons.json');
const clientDataDir = path.resolve(__dirname, '..', 'client', 'src', 'data');

fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(customLessonsPath)) {
  fs.writeFileSync(customLessonsPath, '[]\n', 'utf8');
}

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'DELETE'],
  },
});

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().slice(0, 10);
    const safeExt = /^[.a-z0-9]+$/.test(ext) ? ext : '';
    const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${safeExt}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isImage = file.fieldname === 'image' && file.mimetype.startsWith('image/');
    const isAudio =
      file.fieldname === 'audio' &&
      (file.mimetype.startsWith('audio/') || file.mimetype === 'video/webm');
    if (isImage || isAudio) {
      cb(null, true);
      return;
    }
    cb(new Error(`Định dạng tệp không hợp lệ cho trường ${file.fieldname}`));
  },
});

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeCustomLessons(lessons) {
  await fsp.writeFile(customLessonsPath, `${JSON.stringify(lessons, null, 2)}\n`, 'utf8');
}

async function safeUnlinkUpload(fileUrl) {
  if (!fileUrl || typeof fileUrl !== 'string') return;
  const filename = path.basename(fileUrl);
  if (!filename) return;
  const resolved = path.resolve(uploadsDir, filename);
  if (!resolved.startsWith(path.resolve(uploadsDir) + path.sep)) return;
  try {
    await fsp.unlink(resolved);
  } catch {
    // File may already be deleted; ignore safely.
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'hoc-cung-anh-server',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/lessons', async (_req, res) => {
  const [math, vietnamese, custom] = await Promise.all([
    readJsonSafe(path.join(clientDataDir, 'mathLessons.json'), []),
    readJsonSafe(path.join(clientDataDir, 'vietnameseLessons.json'), []),
    readJsonSafe(customLessonsPath, []),
  ]);

  res.json({ math, vietnamese, custom });
});

app.post(
  '/api/lessons/custom',
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'audio', maxCount: 1 },
  ]),
  async (req, res) => {
    const phrase = String(req.body?.phrase || '').trim();
    const category = String(req.body?.category || 'word-meaning').trim();

    if (!phrase) {
      return res.status(400).json({ error: 'Thiếu cụm từ tiếng Việt.' });
    }

    const imageFile = req.files?.image?.[0];
    const audioFile = req.files?.audio?.[0];

    const newItem = {
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      phrase,
      category,
      imageUrl: imageFile ? `/uploads/${imageFile.filename}` : null,
      audioUrl: audioFile ? `/uploads/${audioFile.filename}` : null,
      createdAt: new Date().toISOString(),
    };

    const current = await readJsonSafe(customLessonsPath, []);
    const next = [newItem, ...current];
    await writeCustomLessons(next);

    io.emit('lessons:updated', { action: 'add', item: newItem });
    return res.status(201).json(newItem);
  }
);

app.delete('/api/lessons/custom/:id', async (req, res) => {
  const { id } = req.params;
  const current = await readJsonSafe(customLessonsPath, []);
  const target = current.find((item) => item.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Không tìm thấy bài học tùy chỉnh.' });
  }

  const next = current.filter((item) => item.id !== id);
  await writeCustomLessons(next);
  await Promise.all([safeUnlinkUpload(target.imageUrl), safeUnlinkUpload(target.audioUrl)]);

  io.emit('lessons:updated', { action: 'delete', id });
  return res.json({ ok: true, id });
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || 'Lỗi xử lý yêu cầu.' });
});

function normalizeRoomCode(code) {
  return String(code || '')
    .trim()
    .slice(0, 8);
}

io.on('connection', (socket) => {
  socket.on('room:join', (payload = {}, ack) => {
    const roomCode = normalizeRoomCode(payload.roomCode);
    const role = payload.role === 'tutor' ? 'tutor' : 'student';

    if (!roomCode) {
      if (typeof ack === 'function') ack({ ok: false, error: 'Mã phòng không hợp lệ.' });
      return;
    }

    for (const joinedRoom of socket.rooms) {
      if (joinedRoom !== socket.id) {
        socket.leave(joinedRoom);
      }
    }

    socket.join(roomCode);
    socket.data.roomCode = roomCode;
    socket.data.role = role;

    const roomSize = io.sockets.adapter.rooms.get(roomCode)?.size || 1;
    socket.to(roomCode).emit('room:peer-joined', { role, roomSize });

    if (typeof ack === 'function') {
      ack({ ok: true, roomCode, role, roomSize });
    }
  });

  socket.on('sync:change-lesson', (payload = {}) => {
    const roomCode = normalizeRoomCode(payload.roomCode || socket.data.roomCode);
    if (!roomCode) return;
    socket.to(roomCode).emit('sync:change-lesson', payload);
  });

  socket.on('sync:drag-item', (payload = {}) => {
    const roomCode = normalizeRoomCode(payload.roomCode || socket.data.roomCode);
    if (!roomCode) return;
    socket.to(roomCode).emit('sync:drag-item', payload);
  });

  socket.on('tutor:spotlight-hint', (payload = {}) => {
    const roomCode = normalizeRoomCode(payload.roomCode || socket.data.roomCode);
    if (!roomCode) return;
    socket.to(roomCode).emit('tutor:spotlight-hint', payload);
  });

  socket.on('tutor:praise', (payload = {}) => {
    const roomCode = normalizeRoomCode(payload.roomCode || socket.data.roomCode);
    if (!roomCode) return;
    io.to(roomCode).emit('tutor:praise', payload);
  });

  socket.on('mascot:state', (payload = {}) => {
    const roomCode = normalizeRoomCode(payload.roomCode || socket.data.roomCode);
    if (!roomCode) return;
    socket.to(roomCode).emit('mascot:state', payload);
  });

  socket.on('disconnect', () => {
    const roomCode = socket.data.roomCode;
    if (!roomCode) return;
    const roomSize = io.sockets.adapter.rooms.get(roomCode)?.size || 0;
    socket.to(roomCode).emit('room:peer-left', {
      role: socket.data.role,
      roomSize,
    });
  });
});

server.listen(PORT, () => {
  console.log(`[server] Hoc Cung Anh server listening on http://localhost:${PORT}`);
});
