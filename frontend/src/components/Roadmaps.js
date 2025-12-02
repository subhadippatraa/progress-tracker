import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Plus, 
  ExternalLink, 
  CheckCircle2, 
  Circle,
  TrendingUp,
  Target,
  Sparkles
} from 'lucide-react';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Input from './ui/Input';

const API_BASE_URL = 'http://localhost:5001/api';

const PREDEFINED_ROADMAPS = [
  {
    name: 'LeetCode 150',
    description: 'Essential LeetCode problems for interviews',
    category: 'DSA',
    icon: '🔥',
    color: 'from-orange-500 to-red-500'
  },
  {
    name: 'Striver SDE Sheet',
    description: 'Complete SDE preparation roadmap',
    category: 'DSA',
    icon: '⚡',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    name: 'Top 50 SQL',
    description: 'Most important SQL problems',
    category: 'Database',
    icon: '💾',
    color: 'from-green-500 to-emerald-500'
  },
  {
    name: 'OOPS Concepts',
    description: 'Object-Oriented Programming fundamentals',
    category: 'Core CS',
    icon: '🎯',
    color: 'from-purple-500 to-pink-500'
  },
  {
    name: 'DBMS',
    description: 'Database Management Systems concepts',
    category: 'Core CS',
    icon: '🗄️',
    color: 'from-indigo-500 to-blue-500'
  },
  {
    name: 'Operating Systems',
    description: 'OS concepts and interview questions',
    category: 'Core CS',
    icon: '💻',
    color: 'from-teal-500 to-cyan-500'
  },
  {
    name: 'Computer Networks',
    description: 'Networking fundamentals and protocols',
    category: 'Core CS',
    icon: '🌐',
    color: 'from-yellow-500 to-orange-500'
  }
];

function Roadmaps() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoadmap, setNewRoadmap] = useState({ name: '', description: '' });
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const loadRoadmaps = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/topics`);
      setTopics(response.data);
    } catch (error) {
      console.error('Failed to load roadmaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFromTemplate = async (template) => {
    try {
      // Check if roadmap already exists
      const existing = topics.find(t => t.name === template.name);
      if (existing) {
        alert('This roadmap already exists!');
        return;
      }

      const response = await axios.post(`${API_BASE_URL}/topics`, {
        name: template.name
      });
      
      setTopics([...topics, { ...response.data, subtopicCount: 0 }]);
      alert(`${template.name} roadmap created successfully!`);
    } catch (error) {
      console.error('Failed to create roadmap:', error);
      alert('Failed to create roadmap');
    }
  };

  const handleCreateCustom = async (e) => {
    e.preventDefault();
    if (!newRoadmap.name.trim()) return;

    try {
      const response = await axios.post(`${API_BASE_URL}/topics`, {
        name: newRoadmap.name
      });
      setTopics([...topics, { ...response.data, subtopicCount: 0 }]);
      setNewRoadmap({ name: '', description: '' });
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create roadmap:', error);
      alert('Failed to create roadmap');
    }
  };

  const roadmapTopics = topics.filter(t => 
    PREDEFINED_ROADMAPS.some(r => r.name === t.name) || 
    !PREDEFINED_ROADMAPS.some(r => r.name === t.name)
  );

  const availableTemplates = PREDEFINED_ROADMAPS.filter(template => 
    !topics.some(t => t.name === template.name)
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
              <Target className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Roadmaps
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Track your progress through structured learning paths
          </p>
        </div>

        {/* Available Templates */}
        {availableTemplates.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-500" />
              Quick Start Templates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableTemplates.map((template, index) => (
                <motion.div
                  key={template.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleCreateFromTemplate(template)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center text-2xl`}>
                      {template.icon}
                    </div>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                      {template.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {template.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {template.description}
                  </p>
                  <Button size="sm" className="w-full">
                    Create Roadmap
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Your Roadmaps */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-500" />
            Your Roadmaps
          </h2>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Custom
          </Button>
        </div>

        {/* Roadmaps List */}
        {roadmapTopics.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-12 text-center"
          >
            <Target className="h-16 w-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No roadmaps yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Get started by selecting a template or creating a custom roadmap
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Roadmap
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmapTopics.map((topic, index) => {
              const template = PREDEFINED_ROADMAPS.find(r => r.name === topic.name);
              const isPredefined = !!template;
              
              return (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => setSelectedRoadmap(topic)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${
                      template?.color || 'from-gray-500 to-gray-600'
                    } flex items-center justify-center text-2xl`}>
                      {template?.icon || '📚'}
                    </div>
                    {isPredefined && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                        Template
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {topic.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {template?.description || 'Custom roadmap'}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <BookOpen className="h-4 w-4" />
                      <span>{topic.subtopicCount || 0} sections</span>
                    </div>
                    <ExternalLink className="h-4 w-4 text-gray-400" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Custom Roadmap Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setNewRoadmap({ name: '', description: '' });
        }}
        title="Create Custom Roadmap"
      >
        <form onSubmit={handleCreateCustom} className="space-y-4">
          <Input
            label="Roadmap Name"
            type="text"
            value={newRoadmap.name}
            onChange={(e) => setNewRoadmap({ ...newRoadmap, name: e.target.value })}
            placeholder="e.g., System Design, Machine Learning"
            required
            autoFocus
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowCreateModal(false);
                setNewRoadmap({ name: '', description: '' });
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              Create Roadmap
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Roadmaps;

