import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2, BookOpen } from 'lucide-react';
import SubtopicCard from './SubtopicCard';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Input from './ui/Input';
import { API_BASE_URL } from '../config';

function TopicCard({ topic, onDelete, onUpdate, onDataChange }) {
  const [subtopics, setSubtopics] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(topic.name);
  const [showAddSubtopic, setShowAddSubtopic] = useState(false);
  const [newSubtopicName, setNewSubtopicName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expanded) {
      loadSubtopics();
    }
  }, [expanded, topic.id]);

  const loadSubtopics = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/topics/${topic.id}/subtopics`);
      setSubtopics(response.data);
    } catch (error) {
      console.error('Failed to load subtopics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (editName.trim() && editName !== topic.name) {
      await onUpdate(topic.id, editName);
    }
    setEditing(false);
  };

  const handleAddSubtopic = async (e) => {
    e.preventDefault();
    if (!newSubtopicName.trim()) return;

    try {
      const response = await axios.post(`${API_BASE_URL}/topics/${topic.id}/subtopics`, {
        name: newSubtopicName
      });
      setSubtopics([...subtopics, { ...response.data, problemCount: 0 }]);
      setNewSubtopicName('');
      setShowAddSubtopic(false);
      if (!expanded) setExpanded(true);
    } catch (error) {
      console.error('Failed to add subtopic:', error);
      alert('Failed to add subtopic');
    }
  };

  const handleDeleteSubtopic = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/subtopics/${id}`);
      setSubtopics(subtopics.filter(s => s.id !== id));
      onDataChange();
    } catch (error) {
      console.error('Failed to delete subtopic:', error);
      alert('Failed to delete subtopic');
    }
  };

  const handleUpdateSubtopic = async (id, newName) => {
    try {
      await axios.put(`${API_BASE_URL}/subtopics/${id}`, { name: newName });
      setSubtopics(subtopics.map(s => s.id === id ? { ...s, name: newName } : s));
    } catch (error) {
      console.error('Failed to update subtopic:', error);
      alert('Failed to update subtopic');
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Topic Header */}
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {expanded ? (
                  <ChevronDown className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>
              
              <div className="flex items-center gap-3 flex-1">
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                {editing ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={handleUpdate}
                    onKeyPress={(e) => e.key === 'Enter' && handleUpdate()}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                ) : (
                  <div className="flex-1">
                    <h3
                      className="text-lg font-semibold text-gray-900 dark:text-white cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      onDoubleClick={() => setEditing(true)}
                    >
                      {topic.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      {topic.subtopicCount || 0} subtopics
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAddSubtopic(true)}
                className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 dark:text-blue-400 transition-colors"
                title="Add Subtopic"
              >
                <Plus className="h-5 w-5" />
              </button>
              <button
                onClick={() => setEditing(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
                title="Edit"
              >
                <Edit2 className="h-5 w-5" />
              </button>
              <button
                onClick={() => onDelete(topic.id)}
                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
                title="Delete"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Subtopics */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-6 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-6">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : subtopics.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <p className="text-sm">No subtopics yet. Add your first subtopic!</p>
                  </div>
                ) : (
                  subtopics.map((subtopic, index) => (
                    <motion.div
                      key={subtopic.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <SubtopicCard
                        subtopic={subtopic}
                        onDelete={handleDeleteSubtopic}
                        onUpdate={handleUpdateSubtopic}
                        onDataChange={onDataChange}
                      />
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Subtopic Modal */}
      <Modal
        isOpen={showAddSubtopic}
        onClose={() => {
          setShowAddSubtopic(false);
          setNewSubtopicName('');
        }}
        title="Add New Subtopic"
      >
        <form onSubmit={handleAddSubtopic} className="space-y-4">
          <Input
            label="Subtopic Name"
            type="text"
            value={newSubtopicName}
            onChange={(e) => setNewSubtopicName(e.target.value)}
            placeholder="e.g., Two Pointers, Sliding Window"
            required
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddSubtopic(false);
                setNewSubtopicName('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Subtopic
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default TopicCard;
