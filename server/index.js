const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const http = require('http');
const session = require('express-session');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] }
});

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'axiom-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}))

const { router: authRouter } = require('./routes/auth');
app.use('/auth', authRouter);
app.use('/api/email',       require('./routes/email'));
app.use('/api/ocr',         require('./routes/ocr'));
app.use('/api/catalog',     require('./routes/catalog'));
app.use('/api/support',     require('./routes/support'));
app.use('/api/procurement', require('./routes/procurement'));
app.use('/api/delivery',    require('./routes/delivery'));
app.use('/api/fraud',       require('./routes/fraud'));
app.use('/api/complaint',   require('./routes/complaint'));
app.use('/api/logs',        require('./routes/logs'));

app.get('/', (req, res) => res.json({ message: 'AXIOM API running 🚀' }));

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id))
})
app.set('io', io);

// Gmail routes (needs session)
const { fetchEmails, sendEmail, markAsRead, createCalendarEvent } = require('./services/gmail');

app.get('/api/gmail/inbox', async (req, res) => {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const emails = await fetchEmails(req.session.tokens)
    res.json(emails)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to fetch emails' })
  }
})

app.post('/api/gmail/send', async (req, res) => {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' })
  try {
    await sendEmail(req.session.tokens, req.body)
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to send email' })
  }
})

app.post('/api/gmail/mark-read', async (req, res) => {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' })
  try {
    await markAsRead(req.session.tokens, req.body.messageId)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark as read' })
  }
})

app.post('/api/gmail/calendar', async (req, res) => {
  if (!req.session.tokens) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const event = await createCalendarEvent(req.session.tokens, req.body)
    res.json({ success: true, event })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to create calendar event' })
  }
})

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected ✅');
    server.listen(process.env.PORT || 5001, () => {
      console.log(`Server running on port ${process.env.PORT || 5001} ✅`);
    });
  })
  .catch(err => console.error('MongoDB connection failed ❌', err));