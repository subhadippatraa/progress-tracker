const express = require('express');
const router = express.Router();
const db = require('../models/database');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Topics
router.get('/topics', requireAuth, (req, res) => {
  db.getAllTopics((err, topics) => {
    if (err) {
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
  db.createTopic(name, (err, id) => {
    if (err) {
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
  db.updateTopic(id, name, (err) => {
    if (err) {
      console.error('Error updating topic:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

router.delete('/topics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  db.deleteTopic(id, (err) => {
    if (err) {
      console.error('Error deleting topic:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

// Subtopics
router.get('/topics/:topicId/subtopics', requireAuth, (req, res) => {
  const topicId = parseInt(req.params.topicId);
  if (isNaN(topicId)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  db.getSubtopicsByTopicId(topicId, (err, subtopics) => {
    if (err) {
      console.error('Error getting subtopics:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json(subtopics);
  });
});

router.post('/topics/:topicId/subtopics', requireAuth, (req, res) => {
  const topicId = parseInt(req.params.topicId);
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Subtopic name required' });
  }
  if (isNaN(topicId)) {
    return res.status(400).json({ error: 'Invalid topic ID' });
  }
  db.createSubtopic(topicId, name, (err, id) => {
    if (err) {
      console.error('Error creating subtopic:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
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
  db.updateSubtopic(id, name, (err) => {
    if (err) {
      console.error('Error updating subtopic:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

router.delete('/subtopics/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  db.deleteSubtopic(id, (err) => {
    if (err) {
      console.error('Error deleting subtopic:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

// Problems
router.get('/subtopics/:subtopicId/problems', requireAuth, (req, res) => {
  const subtopicId = parseInt(req.params.subtopicId);
  if (isNaN(subtopicId)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  db.getProblemsBySubtopicId(subtopicId, (err, problems) => {
    if (err) {
      console.error('Error getting problems:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json(problems);
  });
});

router.post('/subtopics/:subtopicId/problems', requireAuth, (req, res) => {
  const subtopicId = parseInt(req.params.subtopicId);
  const { name, hiddenLink, notes, difficulty } = req.body;
  if (isNaN(subtopicId)) {
    return res.status(400).json({ error: 'Invalid subtopic ID' });
  }
  if (!name || !hiddenLink) {
    return res.status(400).json({ error: 'Problem name and link required' });
  }
  db.createProblem(subtopicId, name, hiddenLink, notes, difficulty, (err, id) => {
    if (err) {
      console.error('Error creating problem:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ id, subtopicId, name, hiddenLink, notes, difficulty: difficulty || 'medium' });
  });
});

router.put('/problems/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const { name, hiddenLink, notes, difficulty } = req.body;
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid problem ID' });
  }
  if (!name || !hiddenLink) {
    return res.status(400).json({ error: 'Problem name and link required' });
  }
  db.updateProblem(id, name, hiddenLink, notes, difficulty, (err) => {
    if (err) {
      console.error('Error updating problem:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

router.patch('/problems/:id/status', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const { solved, revise } = req.body;
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid problem ID' });
  }
  db.updateProblemStatus(id, solved, revise, (err) => {
    if (err) {
      console.error('Error updating problem status:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

router.delete('/problems/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid problem ID' });
  }
  db.deleteProblem(id, (err) => {
    if (err) {
      console.error('Error deleting problem:', err);
      return res.status(500).json({ error: 'Database error: ' + err.message });
    }
    res.json({ success: true });
  });
});

// Dashboard metrics
router.get('/dashboard/metrics', requireAuth, (req, res) => {
  db.getDashboardMetrics((err, metrics) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(metrics);
  });
});

module.exports = router;

