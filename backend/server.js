const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const db = require('./models/database');
const authRoutes = require('./routes/auth');
const apiRoutes = require('./routes/api');
const coreRoutes = require('./routes/core');

// Create admin user if not exists
const createAdminUser = () => {
  const admin = {
    username: 'admin',
    password: 'admin123' // In production, this should be hashed
  };

  db.db.get('SELECT id FROM users WHERE username = ?', [admin.username], (err, row) => {
    if (err) {
      return console.error('Error checking for admin user:', err);
    }
    
    if (!row) {
      db.db.run(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [admin.username, admin.password],
        (err) => {
          if (err) {
            console.error('Error creating admin user:', err);
          } else {
            console.log('Admin user created successfully');
          }
        }
      );
    } else {
      console.log('Admin user already exists');
    }
  });
};

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: 'dsa-tracker-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/api/core', coreRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Create admin user after server starts
  createAdminUser();
});

