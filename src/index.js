require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');
const KnexSessionStore = require('connect-session-knex')(session);
const db = require('../config/db'); // db is now a knex instance

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Session setup
app.use(session({
  store: new KnexSessionStore({
    knex: db,
    tablename: 'sessions' // table name for sessions
  }),
  secret: process.env.SESSION_SECRET || 'a-very-strong-secret-key', // Fallback for dev
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 } // 30 days
}));

// Make user available in all templates
app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Routes
const authRoutes = require('./routes/auth');
const ticketRoutes = require('./routes/tickets');
const adminRoutes = require('./routes/admin');

app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);
app.use('/admin', adminRoutes);

app.get('/', (req, res) => {
  res.render('index');
});

// Health check route
app.get('/health', async (req, res) => {
  try {
    await db.raw('SELECT 1');
    res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (e) {
    res.status(500).json({ status: 'error', db: 'disconnected', error: e.message });
  }
});

const scheduler = require('./services/scheduler');

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);

  // Start scheduled jobs
  scheduler.startDailySummary();
  console.log('Scheduler started.');
});
