const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname, '../../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const coreDbPath = path.join(dbDir, 'core_tracker.db');

class CoreDatabase {
  constructor() {
    this.db = new sqlite3.Database(coreDbPath, (err) => {
      if (err) {
        console.error('Error opening core database:', err);
      } else {
        console.log('Connected to Core Subjects SQLite database');
        this.initTables();
      }
    });
  }

  initTables() {
    // Enable foreign keys
    this.db.run('PRAGMA foreign_keys = ON', (err) => {
      if (err) {
        console.error('Error enabling foreign keys for core DB:', err);
      }
    });

    const queries = [
      `CREATE TABLE IF NOT EXISTS core_topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS core_subtopics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        topicId INTEGER NOT NULL,
        name TEXT NOT NULL,
        FOREIGN KEY (topicId) REFERENCES core_topics(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS core_questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subtopicId INTEGER NOT NULL,
        question TEXT NOT NULL,
        shortNote TEXT,
        readLink TEXT,
        youtubeLink TEXT,
        lastRevised TIMESTAMP,
        isImportant BOOLEAN DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (subtopicId) REFERENCES core_subtopics(id) ON DELETE CASCADE
      )`
    ];

    let index = 0;
    const runNext = () => {
      if (index >= queries.length) {
        return;
      }

      this.db.run(queries[index], (err) => {
        if (err) {
          console.error(`Error creating core table ${index + 1}:`, err);
        }
        index++;
        runNext();
      });
    };

    runNext();
  }

  // Core topics
  getAllCoreTopics(callback) {
    this.db.all(`
      SELECT t.*,
        (SELECT COUNT(*) FROM core_subtopics WHERE topicId = t.id) as subtopicCount
      FROM core_topics t
      ORDER BY t.id
    `, callback);
  }

  createCoreTopic(name, callback) {
    this.db.run('INSERT INTO core_topics (name) VALUES (?)', [name], function(err) {
      callback(err, this.lastID);
    });
  }

  updateCoreTopic(id, name, callback) {
    this.db.run('UPDATE core_topics SET name = ? WHERE id = ?', [name, id], callback);
  }

  deleteCoreTopic(id, callback) {
    this.db.run('DELETE FROM core_topics WHERE id = ?', [id], callback);
  }

  // Core subtopics
  getCoreSubtopicsByTopicId(topicId, callback) {
    this.db.all(`
      SELECT s.*,
        (SELECT COUNT(*) FROM core_questions WHERE subtopicId = s.id) as questionCount
      FROM core_subtopics s
      WHERE s.topicId = ?
      ORDER BY s.id
    `, [topicId], callback);
  }

  createCoreSubtopic(topicId, name, callback) {
    this.db.run(
      'INSERT INTO core_subtopics (topicId, name) VALUES (?, ?)',
      [topicId, name],
      function(err) {
        callback(err, this.lastID);
      }
    );
  }

  updateCoreSubtopic(id, name, callback) {
    this.db.run(
      'UPDATE core_subtopics SET name = ? WHERE id = ?',
      [name, id],
      callback
    );
  }

  deleteCoreSubtopic(id, callback) {
    this.db.run('DELETE FROM core_subtopics WHERE id = ?', [id], callback);
  }

  // Core questions
  getCoreQuestionsBySubtopicId(subtopicId, callback) {
    this.db.all(
      `SELECT id, subtopicId, question, shortNote, readLink, youtubeLink,
              lastRevised, isImportant, createdAt
       FROM core_questions 
       WHERE subtopicId = ? 
       ORDER BY isImportant DESC, createdAt DESC`,
      [subtopicId],
      callback
    );
  }

  createCoreQuestion(subtopicId, questionData, callback) {
    const { question, shortNote, readLink, youtubeLink } = questionData;
    this.db.run(
      `INSERT INTO core_questions 
       (subtopicId, question, shortNote, readLink, youtubeLink, isImportant, lastRevised)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [subtopicId, question, shortNote || null, readLink || null, youtubeLink || null, questionData.isImportant || 0],
      function(err) {
        callback(err, this.lastID);
      }
    );
  }

  updateCoreQuestion(id, questionData, callback) {
    const { question, shortNote, readLink, youtubeLink } = questionData;
    this.db.run(
      `UPDATE core_questions 
       SET question = ?, shortNote = ?, readLink = ?, youtubeLink = ?, 
           isImportant = COALESCE(?, isImportant), 
           lastRevised = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [question, shortNote || null, readLink || null, youtubeLink || null, 
       questionData.isImportant, id],
      callback
    );
  }

  deleteCoreQuestion(id, callback) {
    this.db.run('DELETE FROM core_questions WHERE id = ?', [id], callback);
  }

  // Core dashboard metrics
  getCoreMetrics(callback) {
    this.db.get(`
      SELECT 
        COUNT(*) as totalQuestions,
        SUM(CASE WHEN isImportant = 1 THEN 1 ELSE 0 END) as importantCount,
        COUNT(DISTINCT topicId) as topicCount,
        (SELECT COUNT(DISTINCT subtopicId) FROM core_questions) as subtopicCount
      FROM core_questions q
      JOIN core_subtopics s ON q.subtopicId = s.id
    `, callback);
  }
}

module.exports = new CoreDatabase();


