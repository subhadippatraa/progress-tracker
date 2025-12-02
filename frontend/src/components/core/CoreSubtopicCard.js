import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2, Layers } from 'lucide-react';
import CoreQuestionItem from './CoreQuestionItem';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';

const CORE_API_BASE_URL = 'http://localhost:5001/api/core';

function CoreSubtopicCard({ subtopic, onDelete, onUpdate, onDataChange }) {
  const [questions, setQuestions] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(subtopic.name);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    difficulty: 'medium',
    shortNote: '',
    readLink: '',
    youtube1: '',
    youtube2: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expanded) {
      loadQuestions();
    }
  }, [expanded, subtopic.id]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${CORE_API_BASE_URL}/subtopics/${subtopic.id}/questions`);
      setQuestions(response.data);
    } catch (error) {
      console.error('Failed to load core questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (editName.trim() && editName !== subtopic.name) {
      await onUpdate(subtopic.id, editName);
    }
    setEditing(false);
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.question.trim()) {
      alert('Question text is required');
      return;
    }

    try {
      const response = await axios.post(`${CORE_API_BASE_URL}/subtopics/${subtopic.id}/questions`, {
        question: newQuestion.question,
        difficulty: newQuestion.difficulty || 'medium',
        shortNote: newQuestion.shortNote,
        readLink: newQuestion.readLink,
        youtube1: newQuestion.youtube1,
        youtube2: newQuestion.youtube2,
      });
      setQuestions([...questions, response.data]);
      setNewQuestion({
        question: '',
        difficulty: 'medium',
        shortNote: '',
        readLink: '',
        youtube1: '',
        youtube2: '',
      });
      setShowAddQuestion(false);
      if (!expanded) setExpanded(true);
      onDataChange();
    } catch (error) {
      console.error('Failed to add core question:', error);
      alert('Failed to add question');
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await axios.delete(`${CORE_API_BASE_URL}/questions/${id}`);
      setQuestions(questions.filter(q => q.id !== id));
      onDataChange();
    } catch (error) {
      console.error('Failed to delete core question:', error);
      alert('Failed to delete question');
    }
  };

  const handleUpdateQuestion = async (id, questionText, difficulty, shortNote, readLink, youtube1, youtube2) => {
    try {
      await axios.put(`${CORE_API_BASE_URL}/questions/${id}`, {
        question: questionText,
        difficulty,
        shortNote,
        readLink,
        youtube1,
        youtube2,
      });
      setQuestions(questions.map(q =>
        q.id === id
          ? { ...q, question: questionText, difficulty, shortNote, readLink, youtube1, youtube2 }
          : q
      ));
    } catch (error) {
      console.error('Failed to update core question:', error);
      alert('Failed to update question');
    }
  };

  return (
    <>
      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Subtopic Header */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
              >
                {expanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                )}
              </button>
              
              <div className="flex items-center gap-2 flex-1">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
                  <Layers className="h-4 w-4 text-white" />
                </div>
                {editing ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={handleUpdate}
                    onKeyPress={(e) => e.key === 'Enter' && handleUpdate()}
                    className="flex-1 px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                ) : (
                  <div className="flex-1">
                    <h4
                      className="text-base font-medium text-gray-900 dark:text-white cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      onDoubleClick={() => setEditing(true)}
                    >
                      {subtopic.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {subtopic.questionCount || 0} questions
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowAddQuestion(true)}
                className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 transition-colors"
                title="Add Question"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
                title="Edit"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(subtopic.id)}
                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Questions */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-2 border-t border-gray-200 dark:border-gray-700 pt-4">
                {loading ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : questions.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    <p className="text-xs">No questions yet. Add your first question!</p>
                  </div>
                ) : (
                  questions.map((q, index) => (
                    <motion.div
                      key={q.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <CoreQuestionItem
                        question={q}
                        onDelete={handleDeleteQuestion}
                        onUpdate={handleUpdateQuestion}
                      />
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Question Modal */}
      <Modal
        isOpen={showAddQuestion}
        onClose={() => {
          setShowAddQuestion(false);
          setNewQuestion({
            question: '',
            difficulty: 'medium',
            shortNote: '',
            readLink: '',
            youtube1: '',
            youtube2: '',
          });
        }}
        title="Add New Core Question"
        size="lg"
      >
        <form onSubmit={handleAddQuestion} className="space-y-4">
          <Input
            label="Question"
            type="text"
            value={newQuestion.question}
            onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
            placeholder="e.g., What is normalization in DBMS?"
            required
            autoFocus
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Difficulty
            </label>
            <select
              value={newQuestion.difficulty}
              onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <Input
            label="Short Note / Answer"
            type="text"
            value={newQuestion.shortNote}
            onChange={(e) => setNewQuestion({ ...newQuestion, shortNote: e.target.value })}
            placeholder="Brief explanation or key points"
          />
          <Input
            label="Read More Link"
            type="url"
            value={newQuestion.readLink}
            onChange={(e) => setNewQuestion({ ...newQuestion, readLink: e.target.value })}
            placeholder="https://..."
          />
          <Input
            label="YouTube Link 1"
            type="url"
            value={newQuestion.youtube1}
            onChange={(e) => setNewQuestion({ ...newQuestion, youtube1: e.target.value })}
            placeholder="https://youtube.com/..."
          />
          <Input
            label="YouTube Link 2"
            type="url"
            value={newQuestion.youtube2}
            onChange={(e) => setNewQuestion({ ...newQuestion, youtube2: e.target.value })}
            placeholder="https://youtube.com/..."
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddQuestion(false);
                setNewQuestion({
                  question: '',
                  difficulty: 'medium',
                  shortNote: '',
                  readLink: '',
                  youtube1: '',
                  youtube2: '',
                });
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Question
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default CoreSubtopicCard;


