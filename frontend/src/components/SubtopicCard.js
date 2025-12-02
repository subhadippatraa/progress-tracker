import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2, Layers } from 'lucide-react';
import ProblemItem from './ProblemItem';
import Modal from './ui/Modal';
import Input from './ui/Input';
import Button from './ui/Button';
import { API_BASE_URL } from '../config';

function SubtopicCard({ subtopic, onDelete, onUpdate, onDataChange }) {
  const [problems, setProblems] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(subtopic.name);
  const [showAddProblem, setShowAddProblem] = useState(false);
  const [newProblem, setNewProblem] = useState({
    name: '',
    hiddenLink: '',
    notes: '',
    difficulty: 'medium',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expanded) {
      loadProblems();
    }
  }, [expanded, subtopic.id]);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/subtopics/${subtopic.id}/problems`);
      setProblems(response.data);
    } catch (error) {
      console.error('Failed to load problems:', error);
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

  const handleAddProblem = async (e) => {
    e.preventDefault();
    if (!newProblem.name.trim() || !newProblem.hiddenLink.trim()) {
      alert('Problem name and link are required');
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/subtopics/${subtopic.id}/problems`, {
        name: newProblem.name,
        hiddenLink: newProblem.hiddenLink,
        notes: newProblem.notes,
        difficulty: newProblem.difficulty || 'medium',
      });
      setProblems([...problems, { ...response.data, solved: 0, revise: 0 }]);
      setNewProblem({ name: '', hiddenLink: '', notes: '', difficulty: 'medium' });
      setShowAddProblem(false);
      if (!expanded) setExpanded(true);
      onDataChange();
    } catch (error) {
      console.error('Failed to add problem:', error);
      alert('Failed to add problem');
    }
  };

  const handleDeleteProblem = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/problems/${id}`);
      setProblems(problems.filter(p => p.id !== id));
      onDataChange();
    } catch (error) {
      console.error('Failed to delete problem:', error);
      alert('Failed to delete problem');
    }
  };

  const handleUpdateProblem = async (id, name, hiddenLink, notes, difficulty) => {
    try {
      await axios.put(`${API_BASE_URL}/problems/${id}`, {
        name,
        hiddenLink,
        notes,
        difficulty,
      });
      setProblems(problems.map(p => p.id === id ? { ...p, name, hiddenLink, notes, difficulty } : p));
    } catch (error) {
      console.error('Failed to update problem:', error);
      alert('Failed to update problem');
    }
  };

  const handleProblemStatusChange = async (id, solved, revise) => {
    try {
      await axios.patch(`${API_BASE_URL}/problems/${id}/status`, {
        solved,
        revise
      });
      setProblems(problems.map(p => 
        p.id === id ? { ...p, solved: solved ? 1 : 0, revise: revise ? 1 : 0 } : p
      ));
      onDataChange();
    } catch (error) {
      console.error('Failed to update problem status:', error);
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
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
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
                      {subtopic.problemCount || 0} problems
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowAddProblem(true)}
                className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 transition-colors"
                title="Add Problem"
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

        {/* Problems */}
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
                ) : problems.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    <p className="text-xs">No problems yet. Add your first problem!</p>
                  </div>
                ) : (
                  problems.map((problem, index) => (
                    <motion.div
                      key={problem.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <ProblemItem
                        problem={problem}
                        onDelete={handleDeleteProblem}
                        onUpdate={handleUpdateProblem}
                        onStatusChange={handleProblemStatusChange}
                      />
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Problem Modal */}
      <Modal
        isOpen={showAddProblem}
        onClose={() => {
          setShowAddProblem(false);
          setNewProblem({ name: '', hiddenLink: '', notes: '' });
        }}
        title="Add New Problem"
        size="lg"
      >
        <form onSubmit={handleAddProblem} className="space-y-4">
          <Input
            label="Problem Name"
            type="text"
            value={newProblem.name}
            onChange={(e) => setNewProblem({ ...newProblem, name: e.target.value })}
            placeholder="e.g., Two Sum, Valid Parentheses"
            required
            autoFocus
          />
          <Input
            label="Problem URL"
            type="url"
            value={newProblem.hiddenLink}
            onChange={(e) => setNewProblem({ ...newProblem, hiddenLink: e.target.value })}
            placeholder="https://leetcode.com/problems/..."
            required
          />
          <Input
            label="Notes (Optional)"
            type="text"
            value={newProblem.notes}
            onChange={(e) => setNewProblem({ ...newProblem, notes: e.target.value })}
            placeholder="Add any notes or hints"
          />
          <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Difficulty
              </label>
              <select
                value={newProblem.difficulty}
                onChange={(e) => setNewProblem({ ...newProblem, difficulty: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddProblem(false);
                setNewProblem({ name: '', hiddenLink: '', notes: '', difficulty: 'medium' });
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Problem
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default SubtopicCard;
