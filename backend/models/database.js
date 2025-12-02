const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname, '../../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'dsa_tracker.db');

class Database {
  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      } else {
        console.log('Connected to SQLite database');
        this.initTables();
      }
    });
  }

  initTables() {
    // Enable foreign keys
    this.db.run('PRAGMA foreign_keys = ON', (err) => {
      if (err) {
        console.error('Error enabling foreign keys:', err);
      }
    });

    const queries = [
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS subtopics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        topicId INTEGER NOT NULL,
        name TEXT NOT NULL,
        FOREIGN KEY (topicId) REFERENCES topics(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS problems (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subtopicId INTEGER NOT NULL,
        name TEXT NOT NULL,
        hiddenLink TEXT NOT NULL,
        solved INTEGER DEFAULT 0,
        revise INTEGER DEFAULT 0,
        notes TEXT,
        difficulty TEXT DEFAULT 'medium',
        FOREIGN KEY (subtopicId) REFERENCES subtopics(id) ON DELETE CASCADE
      )`
    ];

    // Run queries sequentially
    let index = 0;
    const runNext = () => {
      if (index >= queries.length) {
        // Try to add difficulty column if it doesn't exist (ignore duplicate errors)
        this.db.run(
          "ALTER TABLE problems ADD COLUMN difficulty TEXT DEFAULT 'medium'",
          (err) => {
            if (err && !String(err.message).includes('duplicate column name')) {
              console.error('Error adding difficulty column to problems:', err);
            }
            // All tables and columns ready, now create default user if needed
            this.db.get('SELECT * FROM users WHERE username = ?', ['admin'], (uErr, row) => {
              if (uErr) {
                console.error('Error checking for admin user:', uErr);
              } else if (!row) {
                this.db.run(
                  'INSERT INTO users (username, password) VALUES (?, ?)',
                  ['admin', 'admin123'],
                  (insErr) => {
                    if (insErr) console.error('Error creating default user:', insErr);
                    else console.log('Default admin user created (username: admin, password: admin123)');
                  }
                );
              } else {
                console.log('Admin user already exists');
              }
            });
          }
        );
        return;
      }

      this.db.run(queries[index], (err) => {
        if (err) {
          console.error(`Error creating table ${index + 1}:`, err);
        }
        index++;
        runNext();
      });
    };

    runNext();
  }

  // User methods
  getUserByUsername(username, callback) {
    this.db.get('SELECT * FROM users WHERE username = ?', [username], callback);
  }

  // Topic methods
  getAllTopics(callback) {
    this.db.all(`
      SELECT t.*, 
        (SELECT COUNT(*) FROM subtopics WHERE topicId = t.id) as subtopicCount
      FROM topics t
      ORDER BY t.id
    `, callback);
  }

  getTopicById(id, callback) {
    this.db.get('SELECT * FROM topics WHERE id = ?', [id], callback);
  }

  createTopic(name, callback) {
    this.db.run('INSERT INTO topics (name) VALUES (?)', [name], function(err) {
      callback(err, this.lastID);
    });
  }

  updateTopic(id, name, callback) {
    this.db.run('UPDATE topics SET name = ? WHERE id = ?', [name, id], callback);
  }

  deleteTopic(id, callback) {
    this.db.run('DELETE FROM topics WHERE id = ?', [id], callback);
  }

  // Subtopic methods
  getSubtopicsByTopicId(topicId, callback) {
    this.db.all(`
      SELECT s.*,
        (SELECT COUNT(*) FROM problems WHERE subtopicId = s.id) as problemCount
      FROM subtopics s
      WHERE s.topicId = ?
      ORDER BY s.id
    `, [topicId], callback);
  }

  getSubtopicById(id, callback) {
    this.db.get('SELECT * FROM subtopics WHERE id = ?', [id], callback);
  }

  createSubtopic(topicId, name, callback) {
    this.db.run('INSERT INTO subtopics (topicId, name) VALUES (?, ?)', 
      [topicId, name], function(err) {
      callback(err, this.lastID);
    });
  }

  updateSubtopic(id, name, callback) {
    this.db.run('UPDATE subtopics SET name = ? WHERE id = ?', [name, id], callback);
  }

  deleteSubtopic(id, callback) {
    this.db.run('DELETE FROM subtopics WHERE id = ?', [id], callback);
  }

  // Problem methods
  getProblemsBySubtopicId(subtopicId, callback) {
    this.db.all('SELECT * FROM problems WHERE subtopicId = ? ORDER BY id', 
      [subtopicId], callback);
  }

  getProblemById(id, callback) {
    this.db.get('SELECT * FROM problems WHERE id = ?', [id], callback);
  }

  createProblem(subtopicId, name, hiddenLink, notes, difficulty, callback) {
    this.db.run(
      'INSERT INTO problems (subtopicId, name, hiddenLink, notes, difficulty) VALUES (?, ?, ?, ?, ?)',
      [subtopicId, name, hiddenLink, notes || '', difficulty || 'medium'],
      function(err) {
        callback(err, this.lastID);
      }
    );
  }

  updateProblem(id, name, hiddenLink, notes, difficulty, callback) {
    this.db.run(
      'UPDATE problems SET name = ?, hiddenLink = ?, notes = ?, difficulty = ? WHERE id = ?',
      [name, hiddenLink, notes || '', difficulty || 'medium', id],
      callback
    );
  }

  updateProblemStatus(id, solved, revise, callback) {
    this.db.run(
      'UPDATE problems SET solved = ?, revise = ? WHERE id = ?',
      [solved ? 1 : 0, revise ? 1 : 0, id],
      callback
    );
  }

  deleteProblem(id, callback) {
    this.db.run('DELETE FROM problems WHERE id = ?', [id], callback);
  }

  // Dashboard metrics
  getDashboardMetrics(callback) {
    this.db.get(`
      SELECT 
        COUNT(*) as totalProblems,
        SUM(CASE WHEN solved = 1 THEN 1 ELSE 0 END) as solvedCount,
        SUM(CASE WHEN solved = 0 THEN 1 ELSE 0 END) as unsolvedCount,
        SUM(CASE WHEN revise = 1 THEN 1 ELSE 0 END) as reviseCount
      FROM problems
    `, callback);
  }
}

module.exports = new Database();

