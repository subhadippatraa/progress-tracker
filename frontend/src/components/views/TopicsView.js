import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Search } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import TopicCard from '../TopicCard';
import { API_BASE_URL } from '../../config';

function TopicsView() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/topics`);
      setTopics(response.data);
    } catch (error) {
      console.error('Failed to load topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;

    try {
      const response = await axios.post(`${API_BASE_URL}/topics`, {
        name: newTopicName
      });
      setTopics([...topics, { ...response.data, subtopicCount: 0 }]);
      setNewTopicName('');
      setShowAddTopic(false);
    } catch (error) {
      console.error('Failed to add topic:', error);
      alert('Failed to add topic');
    }
  };

  const handleDeleteTopic = async (id) => {
    if (!window.confirm('Delete this topic and all its subtopics and problems?')) {
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/topics/${id}`);
      setTopics(topics.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to delete topic:', error);
      alert('Failed to delete topic');
    }
  };

  const handleUpdateTopic = async (id, newName) => {
    try {
      await axios.put(`${API_BASE_URL}/topics/${id}`, { name: newName });
      setTopics(topics.map(t => t.id === id ? { ...t, name: newName } : t));
    } catch (error) {
      console.error('Failed to update topic:', error);
      alert('Failed to update topic');
    }
  };

  const filteredTopics = topics.filter(topic =>
    topic.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Topics
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Organize your learning by topics
          </p>
        </div>

        {/* Search and Add */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Button
            onClick={() => setShowAddTopic(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Topic
          </Button>
        </div>

        {/* Topics List */}
        <div className="space-y-4">
          {filteredTopics.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center"
            >
              <BookOpen className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {searchQuery ? 'No topics found' : 'No topics yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {searchQuery 
                  ? 'Try a different search term'
                  : 'Get started by adding your first topic'
                }
              </p>
              {!searchQuery && (
                <Button onClick={() => setShowAddTopic(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Topic
                </Button>
              )}
            </motion.div>
          ) : (
            filteredTopics.map((topic, index) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <TopicCard
                  topic={topic}
                  onDelete={handleDeleteTopic}
                  onUpdate={handleUpdateTopic}
                  onDataChange={loadTopics}
                />
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Add Topic Modal */}
      <Modal
        isOpen={showAddTopic}
        onClose={() => {
          setShowAddTopic(false);
          setNewTopicName('');
        }}
        title="Add New Topic"
      >
        <form onSubmit={handleAddTopic} className="space-y-4">
          <Input
            label="Topic Name"
            type="text"
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            placeholder="e.g., Arrays, Linked Lists, Trees"
            required
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddTopic(false);
                setNewTopicName('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Add Topic
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default TopicsView;

