const express = require('express');
const router = express.Router();
const coreDb = require('../models/coreDatabase');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Core Topics
router.get('/topics', requireAuth, (req, res) => {
  coreDb.getAllCoreTopics((err, topics) => {
    if (err) {
      console.error('Error getting core topics:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(topics);
  });
});

router.post('/topics', requireAuth, (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Topic name required' });
  }
  coreDb.createCoreTopic(name, (err, id) => {
    if (err) {
      console.error('Error creating core topic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ id, name });
  });
});

router.put('/topics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const { name } = req.body;
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Topic name required' });
  }
  coreDb.updateCoreTopic(id, name, (err) => {
    if (err) {
      console.error('Error updating core topic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

router.delete('/topics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  coreDb.deleteCoreTopic(id, (err) => {
    if (err) {
      console.error('Error deleting core topic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

// Core Subtopics
router.get('/topics/:topicId/subtopics', requireAuth, (req, res) => {
  const topicId = parseInt(req.params.topicId);
  if (isNaN(topicId)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  coreDb.getCoreSubtopicsByTopicId(topicId, (err, subtopics) => {
    if (err) {
      console.error('Error getting core subtopics:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(subtopics);
  });
});

router.post('/topics/:topicId/subtopics', requireAuth, (req, res) => {
  const topicId = parseInt(req.params.topicId);
  const { name } = req.body;
  if (isNaN(topicId)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Subtopic name required' });
  }
  coreDb.createCoreSubtopic(topicId, name, (err, id) => {
    if (err) {
      console.error('Error creating core subtopic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ id, topicId, name });
  });
});

router.put('/subtopics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const { name } = req.body;
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  if (!name) {
    return res.status(400).json({ error: 'Subtopic name required' });
  }
  coreDb.updateCoreSubtopic(id, name, (err) => {
    if (err) {
      console.error('Error updating core subtopic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

router.delete('/subtopics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  coreDb.deleteCoreSubtopic(id, (err) => {
    if (err) {
      console.error('Error deleting core subtopic:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

// Core Questions
router.get('/subtopics/:subtopicId/questions', requireAuth, (req, res) => {
  const subtopicId = parseInt(req.params.subtopicId);
  if (isNaN(subtopicId)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  coreDb.getCoreQuestionsBySubtopicId(subtopicId, (err, questions) => {
    if (err) {
      console.error('Error getting core questions:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(questions);
  });
});

router.post('/subtopics/:subtopicId/questions', requireAuth, (req, res) => {
  const subtopicId = parseInt(req.params.subtopicId);
  const { question, shortNote, readLink, youtubeLink, isImportant } = req.body;
  
  if (isNaN(subtopicId)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  if (!question) {
    return res.status(400).json({ error: 'Question text is required' });
  }

  coreDb.createCoreQuestion(subtopicId, {
    question,
    shortNote,
    readLink,
    youtubeLink,
    isImportant: Boolean(isImportant)
  }, (err, id) => {
    if (err) {
      console.error('Error creating core question:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ 
      id, 
      subtopicId, 
      question, 
      shortNote, 
      readLink, 
      youtubeLink,
      isImportant: Boolean(isImportant),
      createdAt: new Date().toISOString()
    });
  });
});

router.put('/questions/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const { question, shortNote, readLink, youtubeLink, isImportant } = req.body;
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid question ID' });
  }
  if (!question) {
    return res.status(400).json({ error: 'Question text is required' });
  }

  coreDb.updateCoreQuestion(id, {
    question,
    shortNote,
    readLink,
    youtubeLink,
    isImportant: Boolean(isImportant)
  }, (err) => {
    if (err) {
      console.error('Error updating core question:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

router.delete('/questions/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid question ID' });
  }
  coreDb.deleteCoreQuestion(id, (err) => {
    if (err) {
      console.error('Error deleting core question:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true });
  });
});

// Core dashboard metrics
router.get('/dashboard/metrics', requireAuth, (req, res) => {
  coreDb.getCoreMetrics((err, metrics) => {
    if (err) {
      console.error('Error getting core metrics:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(metrics);
  });
});

module.exports = router;


