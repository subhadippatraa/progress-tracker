import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Search } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import CoreTopicCard from '../core/CoreTopicCard';
import { API_BASE_URL } from '../../config';

function CoreTopicsView() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCoreTopics();
  }, []);

  const loadCoreTopics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/core/topics`);
      setTopics(response.data);
    } catch (error) {
      console.error('Failed to load core topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    const trimmedName = newTopicName.trim();
    if (!trimmedName) {
      alert('Please enter a topic name');
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/core/topics`,
        { name: trimmedName },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.data && response.data.id) {
        setTopics(prevTopics => [...prevTopics, { ...response.data, subtopicCount: 0 }]);
        setNewTopicName('');
        setShowAddTopic(false);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Failed to add core topic:', error);
      alert(`Failed to add core topic: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleDeleteTopic = async (id) => {
    if (!window.confirm('Delete this core topic and all its subtopics and questions?')) {
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/core/topics/${id}`);
      setTopics(topics.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to delete core topic:', error);
      alert('Failed to delete core topic');
    }
  };

  const handleUpdateTopic = async (id, newName) => {
    try {
      await axios.put(`${API_BASE_URL}/core/topics/${id}`, { name: newName });
      setTopics(topics.map(t => t.id === id ? { ...t, name: newName } : t));
    } catch (error) {
      console.error('Failed to update core topic:', error);
      alert('Failed to update core topic');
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
          <p className="text-gray-600 dark:text-gray-400">Loading Core Topics...</p>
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
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Core Subjects
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your core computer science subjects and track your progress
          </p>
        </div>

        {/* Search and Add */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <Input
              type="text"
              placeholder="Search core subjects..."
              className="pl-10 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            onClick={() => setShowAddTopic(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Core Subject
          </Button>
        </div>

        {/* Topics Grid */}
        {filteredTopics.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">
              No core subjects found
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Get started by adding a new core subject.
            </p>
            <div className="mt-6">
              <Button
                onClick={() => setShowAddTopic(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Core Subject
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTopics.map((topic) => (
              <CoreTopicCard
                key={topic.id}
                topic={topic}
                onDelete={handleDeleteTopic}
                onUpdate={handleUpdateTopic}
              />
            ))}
          </div>
        )}

        {/* Add Topic Modal */}
        <Modal
          isOpen={showAddTopic}
          onClose={() => {
            setShowAddTopic(false);
            setNewTopicName('');
          }}
          title="Add New Core Topic"
        >
          <form onSubmit={handleAddTopic} className="space-y-4">
            <div>
              <label htmlFor="topicName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Topic Name
              </label>
              <Input
                id="topicName"
                type="text"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                placeholder="E.g., Object-Oriented Programming"
                className="w-full"
                autoFocus
                required
                minLength={2}
                maxLength={100}
              />
            </div>
            <div className="flex justify-end space-x-3 pt-2">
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
              <Button 
                type="submit"
                disabled={!newTopicName.trim()}
              >
                Add Topic
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}

export default CoreTopicsView;
