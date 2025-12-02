import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Layers, Search, BookOpen } from 'lucide-react';
import Input from '../ui/Input';
import { API_BASE_URL } from '../../config';

function SubtopicsView() {
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTopic) {
      loadSubtopics(selectedTopic);
    } else {
      loadAllSubtopics();
    }
  }, [selectedTopic]);

  const loadData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/topics`);
      setTopics(response.data);
      loadAllSubtopics();
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllSubtopics = async () => {
    try {
      const topicsRes = await axios.get(`${API_BASE_URL}/topics`);
      const allSubtopics = [];
      
      for (const topic of topicsRes.data) {
        try {
          const subtopicsRes = await axios.get(`${API_BASE_URL}/topics/${topic.id}/subtopics`);
          const subtopicsWithTopic = subtopicsRes.data.map(st => ({
            ...st,
            topicName: topic.name
          }));
          allSubtopics.push(...subtopicsWithTopic);
        } catch (error) {
          console.error(`Failed to load subtopics for topic ${topic.id}:`, error);
        }
      }
      
      setSubtopics(allSubtopics);
    } catch (error) {
      console.error('Failed to load all subtopics:', error);
    }
  };

  const loadSubtopics = async (topicId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/topics/${topicId}/subtopics`);
      const topic = topics.find(t => t.id === topicId);
      const subtopicsWithTopic = response.data.map(st => ({
        ...st,
        topicName: topic?.name || 'Unknown'
      }));
      setSubtopics(subtopicsWithTopic);
    } catch (error) {
      console.error('Failed to load subtopics:', error);
    }
  };

  const filteredSubtopics = subtopics.filter(subtopic =>
    subtopic.name.toLowerCase().includes(searchQuery.toLowerCase())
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
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Subtopics
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Browse and manage subtopics across all topics
          </p>
        </div>

        {/* Topic Selector */}
        {topics.length > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Filter by Topic
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTopic(null)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedTopic === null
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                All Topics
              </button>
              {topics.map(topic => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedTopic === topic.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  {topic.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subtopics..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Subtopics List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubtopics.length === 0 ? (
            <div className="col-span-full">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center"
              >
                <Layers className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {searchQuery || selectedTopic ? 'No subtopics found' : 'No subtopics yet'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {searchQuery || selectedTopic
                    ? 'Try a different search or topic filter'
                    : 'Subtopics will appear here once you add them to topics'
                  }
                </p>
              </motion.div>
            </div>
          ) : (
            filteredSubtopics.map((subtopic, index) => (
              <motion.div
                key={subtopic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                    <Layers className="h-5 w-5 text-white" />
                  </div>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    {subtopic.problemCount || 0} problems
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {subtopic.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <BookOpen className="h-4 w-4" />
                  <span>
                    {subtopic.topicName || topics.find(t => t.id === subtopic.topicId)?.name || 'Unknown Topic'}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default SubtopicsView;

