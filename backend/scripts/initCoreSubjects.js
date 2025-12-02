const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../database/core_tracker.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    return;
  }
  console.log('Connected to the core_tracker database.');
  
  // Create tables first
  createTables().then(() => {
    // Then initialize the data
    initDatabase();
  }).catch(err => {
    console.error('Error creating tables:', err);
    db.close();
  });
});

// Core Subjects Data
const coreSubjects = {
  'Object-Oriented Programming (OOP)': {
    'Classes and Objects': [
      {
        question: 'What are the four pillars of OOP?',
        shortNote: 'Encapsulation, Abstraction, Inheritance, Polymorphism',
        readLink: 'https://www.geeksforgeeks.org/four-main-object-oriented-programming-concepts-of-java/',
        youtube1: 'https://www.youtube.com/watch?v=1HrDrQ3pLkY',
        youtube2: ''
      },
      {
        question: 'Explain the difference between class and object',
        shortNote: 'Class is a blueprint, object is an instance',
        readLink: 'https://www.geeksforgeeks.org/difference-between-class-and-object/',
        youtube1: 'https://www.youtube.com/watch?v=O_NEbYkil4g',
        youtube2: ''
      }
    ],
    'Inheritance': [
      {
        question: 'What is multiple inheritance and how is it handled in Java?',
        shortNote: 'Java supports multiple inheritance through interfaces',
        readLink: 'https://www.javatpoint.com/multiple-inheritance-in-java',
        youtube1: 'https://www.youtube.com/watch?v=0j8bQH6fjk0',
        youtube2: ''
      }
    ]
  },
  'Operating Systems': {
    'Process Management': [
      {
        question: 'What is the difference between process and thread?',
        shortNote: 'Process is an executing program, thread is a subset of process',
        readLink: 'https://www.geeksforgeeks.org/difference-between-process-and-thread/',
        youtube1: 'https://www.youtube.com/watch?v=4rLW7zjbmAQ',
        youtube2: ''
      }
    ],
    'Memory Management': [
      {
        question: 'Explain paging and segmentation',
        shortNote: 'Paging divides memory into fixed-size blocks, segmentation into variable-sized blocks',
        readLink: 'https://www.geeksforgeeks.org/difference-between-paging-and-segmentation/',
        youtube1: 'https://www.youtube.com/watch?v=p9yZNLeOj4s',
        youtube2: ''
      }
    ]
  },
  'Database Management System (DBMS)': {
    'Normalization': [
      {
        question: 'What are the different normal forms?',
        shortNote: '1NF, 2NF, 3NF, BCNF, 4NF, 5NF',
        readLink: 'https://www.guru99.com/database-normalization.html',
        youtube1: 'https://www.youtube.com/watch?v=GFQaEYEc8_8',
        youtube2: ''
      }
    ]
  },
  'Computer Networks': {
    'OSI Model': [
      {
        question: 'What are the 7 layers of the OSI model?',
        shortNote: 'Physical, Data Link, Network, Transport, Session, Presentation, Application',
        readLink: 'https://www.geeksforgeeks.org/layers-of-osi-model/',
        youtube1: 'https://www.youtube.com/watch?v=0y6FtKsg6J4',
        youtube2: ''
      }
    ]
  }
};

function runQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) {
        console.error('Error executing query:', query);
        console.error(err);
        reject(err);
      } else {
        resolve({ id: this.lastID });
      }
    });
  });
}

async function getTopicId(topicName) {
  return new Promise((resolve, reject) => {
    db.get('SELECT id FROM core_topics WHERE name = ?', [topicName], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row ? row.id : null);
      }
    });
  });
}

async function createTopic(topicName) {
  const topicId = await getTopicId(topicName);
  if (topicId) {
    console.log(`Topic '${topicName}' already exists with ID: ${topicId}`);
    return topicId;
  }
  
  console.log(`Creating topic: ${topicName}`);
  const result = await runQuery('INSERT INTO core_topics (name) VALUES (?)', [topicName]);
  return result.id;
}

async function createSubtopic(topicId, subtopicName) {
  console.log(`Creating subtopic '${subtopicName}' for topic ID: ${topicId}`);
  const result = await runQuery(
    'INSERT INTO core_subtopics (topicId, name) VALUES (?, ?)',
    [topicId, subtopicName]
  );
  return result.id;
}

async function createQuestion(subtopicId, questionData) {
  const { question, shortNote, readLink, youtube1, youtube2 } = questionData;
  
  await runQuery(
    `INSERT INTO core_questions 
    (subtopicId, question, shortNote, readLink, youtube1, youtube2, difficulty) 
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [subtopicId, question, shortNote, readLink, youtube1, youtube2, 'medium']
  );
}

async function createTables() {
  console.log('Dropping existing tables...');
  const dropQueries = [
    'DROP TABLE IF EXISTS core_questions',
    'DROP TABLE IF EXISTS core_subtopics',
    'DROP TABLE IF EXISTS core_topics'
  ];
  
  for (const query of dropQueries) {
    await new Promise((resolve, reject) => {
      db.run(query, (err) => {
        if (err) {
          console.error(`Error dropping table: ${query}`, err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
  
  console.log('Creating new tables...');
  const createQueries = [
    `CREATE TABLE core_topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )`,
    `CREATE TABLE core_subtopics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topicId INTEGER NOT NULL,
      name TEXT NOT NULL,
      FOREIGN KEY (topicId) REFERENCES core_topics(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE core_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subtopicId INTEGER NOT NULL,
      question TEXT NOT NULL,
      shortNote TEXT,
      readLink TEXT,
      youtube1 TEXT,
      youtube2 TEXT,
      difficulty TEXT DEFAULT 'medium',
      lastRevised DATE,
      isImportant BOOLEAN DEFAULT 0,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (subtopicId) REFERENCES core_subtopics(id) ON DELETE CASCADE
    )`
  ];

  for (const query of createQueries) {
    await new Promise((resolve, reject) => {
      db.run(query, (err) => {
        if (err) {
          console.error(`Error creating table: ${query}`, err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
  console.log('Database tables created successfully');
}

async function initDatabase() {
  try {
    // Clear existing data
    await runQuery('DELETE FROM core_questions');
    await runQuery('DELETE FROM core_subtopics');
    await runQuery('DELETE FROM core_topics');

    // Initialize core subjects
    for (const [subject, subtopics] of Object.entries(coreSubjects)) {
      console.log(`\nInitializing ${subject}...`);
      const topicId = await createTopic(subject);
      
      // Add subtopics and questions
      for (const [subtopicName, questions] of Object.entries(subtopics)) {
        const subtopicId = await createSubtopic(topicId, subtopicName);
        
        // Add questions for this subtopic
        for (const question of questions) {
          await createQuestion(subtopicId, question);
          console.log(`  - Added question: ${question.question.substring(0, 50)}...`);
        }
      }
    }

    console.log('\nCore subjects database initialized successfully!');

    // DBMS Subtopics and Questions
    const dbmsNormalizationId = await createSubtopic(dbmsId, 'Normalization');
    await createQuestion(dbmsNormalizationId, {
      question: 'What is database normalization?',
      shortNote: 'Normalization is the process of organizing data to minimize redundancy and dependency by dividing large tables into smaller, related tables.',
      readLink: 'https://www.geeksforgeeks.org/normalization-in-dbms/',
      youtube1: 'https://www.youtube.com/watch?v=ABwY9BbleQM',
      youtube2: ''
    });

    // Network Subtopics and Questions
    const networkTcpIpId = await createSubtopic(networkId, 'TCP/IP Model');
    await createQuestion(networkTcpIpId, {
      question: 'Explain the layers of the TCP/IP model',
      shortNote: 'The TCP/IP model has four layers: Application, Transport, Internet, and Network Interface.',
      readLink: 'https://www.geeksforgeeks.org/tcp-ip-model/',
      youtube1: 'https://www.youtube.com/watch?v=OTwp3xtd4dg',
      youtube2: ''
    });

    console.log('Core subjects initialization completed successfully!');
  } catch (error) {
    console.error('Error initializing core subjects:', error);
  } finally {
    // Close the database connection
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed.');
      }
    });
  }
}
