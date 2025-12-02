import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  ChevronRight, 
  BookOpen, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X, 
  ExternalLink, 
  Youtube,
  Star,
  Bookmark,
  Link2
} from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import { CORE_API_BASE_URL } from '../../config';

function CoreTopicCard({ topic, onDelete, onUpdate, onDataChange }) {
  // Ensure required props are provided
  if (!topic || !topic.id || !topic.name) {
    console.error('CoreTopicCard: Missing required topic prop');
    return null;
  }

  // State hooks
  const [subtopics, setSubtopics] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(topic.name);
  const [showAddSubtopic, setShowAddSubtopic] = useState(false);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [selectedSubtopicId, setSelectedSubtopicId] = useState(null);
  const [newSubtopicName, setNewSubtopicName] = useState('');
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    shortNote: '',
    readLink: '',
    youtubeLink: '',
    isImportant: false
  });
  const [loading, setLoading] = useState(false);
  const [expandedSubtopic, setExpandedSubtopic] = useState(null);

  // Ensure callback functions are defined
  const safeOnDelete = onDelete || (() => console.warn('onDelete not provided to CoreTopicCard'));
  const safeOnUpdate = onUpdate || (() => console.warn('onUpdate not provided to CoreTopicCard'));
  const safeOnDataChange = onDataChange || (() => console.warn('onDataChange not provided to CoreTopicCard'));

  // Load subtopics when expanded or topic changes
  useEffect(() => {
    if (expanded) {
      loadSubtopics();
    }
  }, [expanded, topic.id]);

  const loadSubtopics = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${CORE_API_BASE_URL}/topics/${topic.id}/subtopics`);
      setSubtopics(response.data);
    } catch (error) {
      console.error('Failed to load core subtopics:', error);
      alert('Failed to load subtopics: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      if (editName.trim() && editName !== topic.name) {
        await safeOnUpdate(topic.id, editName);
        // Refresh data after update
        safeOnDataChange();
      }
      setEditing(false);
    } catch (error) {
      console.error('Failed to update topic:', error);
      alert('Failed to update topic: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAddSubtopic = async (e) => {
    e.preventDefault();
    if (!newSubtopicName.trim()) return;

    try {
      const response = await axios.post(
        `${CORE_API_BASE_URL}/topics/${topic.id}/subtopics`,
        { name: newSubtopicName },
        { 
          headers: { 'Content-Type': 'application/json' },
          validateStatus: status => status < 500
        }
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || 'Failed to add subtopic');
      }
      
      setSubtopics([...subtopics, response.data]);
      setNewSubtopicName('');
      setShowAddSubtopic(false);
      safeOnDataChange();
    } catch (error) {
      console.error('Failed to add subtopic:', error);
      alert(`Failed to add subtopic: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleUpdateSubtopic = async (subtopicId, newName) => {
    try {
      await axios.put(
        `${CORE_API_BASE_URL}/subtopics/${subtopicId}`,
        { name: newName },
        { headers: { 'Content-Type': 'application/json' } }
      );
      setSubtopics(subtopics.map(st => 
        st.id === subtopicId ? { ...st, name: newName } : st
      ));
      if (onDataChange) onDataChange();
    } catch (error) {
      console.error('Failed to update subtopic:', error);
      alert('Failed to update subtopic. Please try again.');
    }
  };

  const handleDeleteSubtopic = async (subtopicId) => {
    if (!window.confirm('Delete this subtopic and all its questions?')) return;
    
    try {
      await axios.delete(`${CORE_API_BASE_URL}/subtopics/${subtopicId}`);
      setSubtopics(subtopics.filter(st => st.id !== subtopicId));
      if (onDataChange) onDataChange();
    } catch (error) {
      console.error('Failed to delete subtopic:', error);
      alert('Failed to delete subtopic. Please try again.');
    }
  };

  const toggleSubtopic = (subtopicId) => {
    setExpandedSubtopic(expandedSubtopic === subtopicId ? null : subtopicId);
  };

  const handleAddQuestionClick = (subtopicId, e) => {
    e.stopPropagation();
    setSelectedSubtopicId(subtopicId);
    setNewQuestion({
      question: '',
      shortNote: '',
      readLink: '',
      youtubeLink: '',
      isImportant: false
    });
    setShowAddQuestion(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.question.trim() || !selectedSubtopicId) return;

    try {
      const response = await axios.post(
        `${CORE_API_BASE_URL}/subtopics/${selectedSubtopicId}/questions`,
        {
          ...newQuestion,
          isImportant: newQuestion.isImportant ? 1 : 0
        },
        { 
          headers: { 'Content-Type': 'application/json' },
          validateStatus: status => status < 500
        }
      );
      
      if (response.status >= 400) {
        throw new Error(response.data?.message || 'Failed to add question');
      }
      
      setShowAddQuestion(false);
      setNewQuestion({
        question: '',
        shortNote: '',
        readLink: '',
        youtubeLink: '',
        isImportant: false
      });
      await loadSubtopics(); // Refresh the subtopics to show the new question
      safeOnDataChange();
    } catch (error) {
      console.error('Failed to add question:', error);
      alert(`Failed to add question: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700">
      <div className="p-4 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
        <div 
          className="flex-1 flex items-center space-x-3 cursor-pointer"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          <BookOpen className="h-5 w-5 text-purple-500" />
          {editing ? (
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleUpdate}
              onKeyPress={(e) => e.key === 'Enter' && handleUpdate()}
              autoFocus
              className="text-lg font-medium flex-1"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <h3 
              className="text-lg font-semibold text-gray-900 dark:text-white flex-1"
              onClick={(e) => e.stopPropagation()}
            >
              {topic.name}
            </h3>
          )}
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">
            {subtopics.length} {subtopics.length === 1 ? 'Subtopic' : 'Subtopics'}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowAddSubtopic(true);
            }}
            className="p-1.5 text-gray-400 hover:text-green-500 dark:hover:text-green-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Add Subtopic"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditing(!editing);
              if (!editing) {
                setEditName(topic.name);
              }
            }}
            className={`p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 ${
              editing 
                ? 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' 
                : 'text-gray-400 hover:text-blue-500 dark:hover:text-blue-400'
            }`}
            title={editing ? 'Cancel Edit' : 'Edit'}
          >
            {editing ? <X className="h-4 w-4" /> : <Edit2 className="h-4 w-4" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(`Delete ${topic.name} and all its subtopics and questions?`)) {
                safeOnDelete(topic.id);
              }
            }}
            className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-2 border-t border-gray-200 dark:border-gray-700">
              {loading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                </div>
              ) : subtopics.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    No subtopics found. Add your first subtopic to get started.
                  </p>
                  <Button
                    onClick={() => setShowAddSubtopic(true)}
                    size="sm"
                    variant="outline"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Subtopic
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {subtopics.map((subtopic) => (
                    <div 
                      key={subtopic.id} 
                      className="border rounded-lg overflow-hidden border-gray-200 dark:border-gray-700"
                    >
                      <div 
                        className="p-3 flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700/70 transition-colors"
                        onClick={() => toggleSubtopic(subtopic.id)}
                      >
                        <div className="flex items-center space-x-2">
                          {expandedSubtopic === subtopic.id ? (
                            <ChevronDown className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          )}
                          <span className="font-medium text-gray-900 dark:text-white">
                            {subtopic.name}
                          </span>
                          <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
                            {subtopic.questionCount || 0} {subtopic.questionCount === 1 ? 'Question' : 'Questions'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => handleAddQuestionClick(subtopic.id, e)}
                            className="p-1.5 text-gray-400 hover:text-green-500 dark:hover:text-green-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600"
                            title="Add Question"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      
                      <AnimatePresence>
                        {expandedSubtopic === subtopic.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            {subtopic.questions && subtopic.questions.length > 0 ? (
                              <div className="p-3 space-y-2 bg-white dark:bg-gray-800">
                                {subtopic.questions.map((question) => (
                                  <div 
                                    key={question.id} 
                                    className="p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700 hover:shadow-sm transition-shadow"
                                  >
                                    <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                        <div className="flex items-start">
                                          {question.isImportant && (
                                            <Star className="h-4 w-4 text-yellow-500 mt-1 mr-1.5 flex-shrink-0" fill="currentColor" />
                                          )}
                                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {question.question}
                                          </p>
                                        </div>
                                        
                                        {question.shortNote && (
                                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                                            {question.shortNote}
                                          </p>
                                        )}
                                        
                                        <div className="mt-2 flex flex-wrap gap-3">
                                          {question.readLink && (
                                            <a
                                              href={question.readLink}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center text-xs text-blue-600 dark:text-blue-400 hover:underline"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <ExternalLink className="h-3 w-3 mr-1" />
                                              Read More
                                            </a>
                                          )}
                                          
                                          {question.youtubeLink && (
                                            <a
                                              href={question.youtubeLink}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="inline-flex items-center text-xs text-red-600 dark:text-red-400 hover:underline"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              <Youtube className="h-3.5 w-3.5 mr-1" />
                                              Watch Video
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                      
                                      <div className="flex items-center space-x-1 ml-2">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            // Toggle important status
                                            axios.put(
                                              `${CORE_API_BASE_URL}/questions/${question.id}`,
                                              { 
                                                ...question,
                                                isImportant: !question.isImportant 
                                              },
                                              { 
                                                headers: { 'Content-Type': 'application/json' },
                                                validateStatus: status => status < 500
                                              }
                                            ).then(() => {
                                              loadSubtopics();
                                              safeOnDataChange();
                                            }).catch(error => {
                                              console.error('Failed to update question:', error);
                                              alert('Failed to update question status');
                                            });
                                          }}
                                          className={`p-1.5 rounded-full ${
                                            question.isImportant 
                                              ? 'text-yellow-500 hover:bg-yellow-100 dark:hover:bg-yellow-900/30' 
                                              : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                          }`}
                                          title={question.isImportant ? 'Mark as not important' : 'Mark as important'}
                                        >
                                          <Star className={`h-3.5 w-3.5 ${question.isImportant ? 'fill-current' : ''}`} />
                                        </button>
                                        
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            if (window.confirm('Delete this question?')) {
                                              axios.delete(
                                                `${CORE_API_BASE_URL}/questions/${question.id}`,
                                                { validateStatus: status => status < 500 }
                                              ).then(() => {
                                                loadSubtopics();
                                                safeOnDataChange();
                                              }).catch(error => {
                                                console.error('Failed to delete question:', error);
                                                alert('Failed to delete question');
                                              });
                                            }
                                          }}
                                          className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                                          title="Delete"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                    
                                    {question.lastRevised && (
                                      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                        Last revised: {formatDate(question.lastRevised)}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="p-4 text-center">
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                                  No questions added yet.
                                </p>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => handleAddQuestionClick(subtopic.id, e)}
                                >
                                  <Plus className="h-3.5 w-3.5 mr-1" />
                                  Add Question
                                </Button>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Subtopic Modal */}
      <Modal
        isOpen={showAddSubtopic}
        onClose={() => setShowAddSubtopic(false)}
        title="Add New Subtopic"
      >
        <form onSubmit={handleAddSubtopic} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Subtopic Name
            </label>
            <Input
              value={newSubtopicName}
              onChange={(e) => setNewSubtopicName(e.target.value)}
              placeholder="Enter subtopic name"
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAddSubtopic(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add Subtopic</Button>
          </div>
        </form>
      </Modal>

      {/* Add Question Modal */}
      <Modal
        isOpen={showAddQuestion}
        onClose={() => setShowAddQuestion(false)}
        title="Add New Question"
      >
        <form onSubmit={handleSubmitQuestion} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Question
            </label>
            <Input
              value={newQuestion.question}
              onChange={(e) => setNewQuestion({...newQuestion, question: e.target.value})}
              placeholder="Enter the question"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Short Note (Optional)
            </label>
            <Textarea
              value={newQuestion.shortNote}
              onChange={(e) => setNewQuestion({...newQuestion, shortNote: e.target.value})}
              placeholder="A brief answer or note"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Read More Link (Optional)
            </label>
            <Input
              type="url"
              value={newQuestion.readLink}
              onChange={(e) => setNewQuestion({...newQuestion, readLink: e.target.value})}
              placeholder="https://example.com/read-more"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              YouTube Video Link (Optional)
            </label>
            <Input
              type="url"
              value={newQuestion.youtubeLink}
              onChange={(e) => setNewQuestion({...newQuestion, youtubeLink: e.target.value})}
              placeholder="https://youtube.com/watch?example"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAddQuestion(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add Question</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default CoreTopicCard;
