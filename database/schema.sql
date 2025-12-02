-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);

-- ===== DSA TRACKER TABLES =====

-- DSA Topics table
CREATE TABLE IF NOT EXISTS topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

-- DSA Subtopics table
CREATE TABLE IF NOT EXISTS subtopics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topicId INTEGER NOT NULL,
  name TEXT NOT NULL,
  FOREIGN KEY (topicId) REFERENCES topics(id) ON DELETE CASCADE
);

-- DSA Problems table
CREATE TABLE IF NOT EXISTS problems (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subtopicId INTEGER NOT NULL,
  name TEXT NOT NULL,
  hiddenLink TEXT NOT NULL,
  solved INTEGER DEFAULT 0,
  revise INTEGER DEFAULT 0,
  notes TEXT,
  FOREIGN KEY (subtopicId) REFERENCES subtopics(id) ON DELETE CASCADE
);

-- ===== CORE SUBJECTS TABLES =====

-- Core Topics table
CREATE TABLE IF NOT EXISTS core_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

-- Core Subtopics table
CREATE TABLE IF NOT EXISTS core_subtopics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topicId INTEGER NOT NULL,
  name TEXT NOT NULL,
  FOREIGN KEY (topicId) REFERENCES core_topics(id) ON DELETE CASCADE
);

-- Core Questions table
CREATE TABLE IF NOT EXISTS core_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subtopicId INTEGER NOT NULL,
  question TEXT NOT NULL,
  shortNote TEXT,
  readLink TEXT,
  youtubeLink TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  lastRevised TIMESTAMP,
  isImportant BOOLEAN DEFAULT 0,
  FOREIGN KEY (subtopicId) REFERENCES core_subtopics(id) ON DELETE CASCADE
);

-- Default admin user
INSERT OR IGNORE INTO users (username, password) VALUES ('admin', 'admin123');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_subtopics_topicId ON subtopics(topicId);
CREATE INDEX IF NOT EXISTS idx_problems_subtopicId ON problems(subtopicId);
CREATE INDEX IF NOT EXISTS idx_core_subtopics_topicId ON core_subtopics(topicId);
CREATE INDEX IF NOT EXISTS idx_core_questions_subtopicId ON core_questions(subtopicId);

