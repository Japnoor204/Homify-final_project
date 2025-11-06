const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

// SQLite DB setup
const db = new sqlite3.Database('./homify_users.db', (err) => {
  if (err) return console.error(err.message);
  console.log('Connected to SQLite database.');
});
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  password TEXT,
  googleId TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'homify_secret', resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());
app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
  credentials: true
}));

// Passport config
passport.serializeUser((user, done) => {
  done(null, user.id);
});
passport.deserializeUser((id, done) => {
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    done(err, row);
  });
});

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID || 'GOOGLE_CLIENT_ID_HERE',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'GOOGLE_CLIENT_SECRET_HERE',
  callbackURL: '/auth/google/callback',
}, (accessToken, refreshToken, profile, done) => {
  db.get('SELECT * FROM users WHERE googleId = ?', [profile.id], (err, user) => {
    if (user) return done(null, user);
    // If not found, create new user
    db.run('INSERT INTO users (email, googleId) VALUES (?, ?)', [profile.emails[0].value, profile.id], function(err) {
      if (err) return done(err);
      db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, newUser) => {
        return done(err, newUser);
      });
    });
  });
}));

// Routes
app.get('/', (req, res) => {
  res.send('Homify API running.');
});

// Google OAuth routes
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
app.get('/auth/google/callback', passport.authenticate('google', {
  failureRedirect: '/?error=google',
  session: true,
}), (req, res) => {
  res.redirect('/plathomify.html');
});

app.get('/success', (req, res) => {
  res.send(`<!DOCTYPE html><html><head><title>Google Login Success</title></head><body style="background:#232946;color:#eebbc3;font-family:Quicksand,Arial,sans-serif;text-align:center;padding-top:10vh;"><h1>Hello World</h1><p>Google login was successful.</p></body></html>`);
});

// User registration
app.post('/api/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });
  db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, password], function(err) {
    if (err) return res.status(400).json({ error: 'User already exists or DB error.' });
    res.json({ success: true, userId: this.lastID });
  });
});

// User login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Invalid credentials.' });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: 'Login failed.' });
      res.json({ success: true, user });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}); 