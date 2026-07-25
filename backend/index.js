const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { WebSocketServer } = require('ws');
const { runSimulation } = require('./simulation');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const apiKeysRouter = require('./routes/apiKeys');
const registryRouter = require('./routes/registry');
const flowsRouter = require('./routes/flows');
app.use('/api/keys', apiKeysRouter);
app.use('/api/registry', registryRouter);
app.use('/api/flows', flowsRouter);
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const wss = new WebSocketServer({ server, path: '/telemetry' });

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    // Broadcast the message to all connected clients (e.g. the React UI)
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === 1) { // 1 is OPEN
        client.send(message.toString());
      }
    });
  });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Dummy agent: terima update dari Python script
app.post('/api/agent/status', (req, res) => {
  const { agent_id, status, message } = req.body;
  io.emit('agent_update', { agent_id, status, message, timestamp: new Date().toISOString() });
  console.log(`[Agent ${agent_id}] ${status} - ${message}`);
  res.json({ success: true });
});

// Simulasi workflow AI Agent
let simRunning = false;
app.post('/api/simulation/start', async (req, res) => {
  if (simRunning) {
    return res.status(409).json({ error: 'Simulasi sedang berjalan.' });
  }
  const { prompt = 'Buat aplikasi React sederhana' } = req.body;
  res.json({ success: true, message: 'Simulasi dimulai.' });

  simRunning = true;
  try {
    await runSimulation(io, prompt);
  } finally {
    simRunning = false;
  }
});

// Status simulasi
app.get('/api/simulation/status', (req, res) => {
  res.json({ running: simRunning });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
