import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Plus,
  TrendingUp,
  Code2,
  BookOpen,
} from 'lucide-react';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Input from './ui/Input';
import TopicCard from './TopicCard';
import CoreTopicCard from './core/CoreTopicCard';
import { API_BASE_URL, CORE_API_BASE_URL } from '../config';

const dsaStatCards = [
  {
    id: 'total',
    label: 'Total Problems',
    icon: FileText,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
  },
  {
    id: 'solved',
    label: 'Solved',
    icon: CheckCircle2,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    id: 'unsolved',
    label: 'Unsolved',
    icon: XCircle,
    color: 'from-red-500 to-rose-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
  },
  {
    id: 'revise',
    label: 'To Revise',
    icon: RotateCcw,
    color: 'from-yellow-500 to-amber-500',
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
  },
];

const coreStatCards = [
  {
    id: 'total',
    label: 'Total Questions',
    icon: FileText,
    color: 'from-purple-500 to-pink-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
  },
  {
    id: 'revised',
    label: 'Revised',
    icon: CheckCircle2,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
  },
  {
    id: 'pending',
    label: 'Pending',
    icon: XCircle,
    color: 'from-orange-500 to-amber-500',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
  },
  {
    id: 'important',
    label: 'Important',
    icon: BookOpen,
    color: 'from-red-500 to-pink-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
  }
];

function Dashboard({ username, onLogout }) {
  // State declarations
  const [mode, setMode] = useState('dsa'); // 'dsa' or 'core'
  const [coreTopics, setCoreTopics] = useState([]);
  const [loadingCore, setLoadingCore] = useState(true);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalProblems: 0,
    solvedCount: 0,
    unsolvedCount: 0,
    reviseCount: 0,
  });
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  
  // Memoize fetchCoreTopics to prevent unnecessary re-renders
  const fetchCoreTopics = useCallback(async () => {
    try {
      setLoadingCore(true);
      const response = await axios.get(`${CORE_API_BASE_URL}/topics`);
      setCoreTopics(response.data);
    } catch (error) {
      console.error('Failed to load core topics:', error);
      alert('Failed to load core topics: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoadingCore(false);
    }
  }, [CORE_API_BASE_URL]);

  // Handle adding a new topic
  const handleAddTopic = useCallback(async (e) => {
    e?.preventDefault?.();
    const trimmedName = newTopicName.trim();
    if (!trimmedName) return;

    try {
      if (mode === 'core') {
        await axios.post(
          `${CORE_API_BASE_URL}/topics`,
          { name: trimmedName },
          { headers: { 'Content-Type': 'application/json' } }
        );
        await fetchCoreTopics();
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/topics`,
          { name: trimmedName },
          { headers: { 'Content-Type': 'application/json' } }
        );
        setTopics(prev => [...prev, { ...response.data, subtopicCount: 0 }]);
      }
      
      setNewTopicName('');
      setShowAddTopic(false);
    } catch (error) {
      console.error('Failed to add topic:', error);
      alert(`Failed to add topic: ${error.response?.data?.message || error.message}`);
    }
  }, [newTopicName, mode, fetchCoreTopics, API_BASE_URL, CORE_API_BASE_URL]);

  // Load Core data when mode changes to 'core'
  useEffect(() => {
    if (mode === 'core') {
      fetchCoreTopics();
    }
  }, [mode, fetchCoreTopics]);

  // Load DSA data when mode changes to 'dsa'
  useEffect(() => {
    const loadDSAData = async () => {
      if (mode !== 'dsa') return;
      
      try {
        setLoading(true);
        const [topicsRes, metricsRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/topics`),
          axios.get(`${API_BASE_URL}/dashboard/metrics`)
        ]);
        setTopics(topicsRes.data);
        setMetrics(metricsRes.data);
      } catch (error) {
        console.error('Failed to load DSA data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDSAData();
  }, [mode, API_BASE_URL]);


  const handleDeleteTopic = async (id) => {
    const confirmMessage = mode === 'core'
      ? 'Delete this core topic and all its subtopics and questions?'
      : 'Delete this topic and all its subtopics and problems?';

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      if (mode === 'core') {
        await axios.delete(`${CORE_API_BASE_URL}/topics/${id}`);
        setCoreTopics(prev => prev.filter(topic => topic.id !== id));
        // Refresh core topics list
        fetchCoreTopics();
      } else {
        await axios.delete(`${API_BASE_URL}/topics/${id}`);
        setTopics(prev => prev.filter(topic => topic.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete topic:', error);
      alert('Failed to delete topic: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdateTopic = async (id, newName) => {
    try {
      if (mode === 'core') {
        await axios.put(
          `${CORE_API_BASE_URL}/topics/${id}`, 
          { name: newName },
          { headers: { 'Content-Type': 'application/json' } }
        );
        setCoreTopics(prev => 
          prev.map(topic => (topic.id === id ? { ...topic, name: newName } : topic))
        );
        // Refresh core topics list
        fetchCoreTopics();
      } else {
        await axios.put(
          `${API_BASE_URL}/topics/${id}`, 
          { name: newName },
          { headers: { 'Content-Type': 'application/json' } }
        );
        setTopics(prev => 
          prev.map(topic => (topic.id === id ? { ...topic, name: newName } : topic))
        );
      }
    } catch (error) {
      console.error('Failed to update topic:', error);
      alert('Failed to update topic: ' + (error.response?.data?.message || error.message));
    }
  };

  const currentStatCards = mode === 'core' ? coreStatCards : dsaStatCards;
  const currentTopics = mode === 'core' ? coreTopics : topics;
  const currentLoading = mode === 'core' ? loadingCore : loading;
  const noTopicsMessage = mode === 'core' 
    ? 'No core subjects found. Get started by adding your first core subject.'
    : 'No DSA topics found. Get started by adding your first topic.';

  if (currentLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">
            {mode === 'core' ? 'Loading Core Subjects...' : 'Loading DSA Topics...'}
          </p>
        </div>
      </div>
    );
  }


  const solvedPercentage = mode === 'dsa' && metrics.totalProblems > 0 
    ? Math.round((metrics.solvedCount / metrics.totalProblems) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toggle between DSA and Core Subjects */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg border border-gray-200 dark:border-gray-700 p-1 bg-white dark:bg-gray-800">
            <button
              onClick={() => setMode('dsa')}
              className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 ${
                mode === 'dsa' 
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' 
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              <Code2 className="h-4 w-4" />
              DSA Topics
            </button>
            <button
              onClick={() => setMode('core')}
              className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 ${
                mode === 'core'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' 
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Core Subjects
            </button>
          </div>
        </div>
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {mode === 'dsa'
                  ? 'Track your DSA progress and manage your problems'
                  : 'Track your Core CS subjects (OOPS, DBMS, OS, Networks)'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {(mode === 'dsa' ? dsaStatCards : coreStatCards).map((card, index) => {
            const Icon = card.icon;
            const value =
              mode === 'dsa'
                ? metrics[card.id === 'total' ? 'totalProblems' : `${card.id}Count`] || 0
                : metrics[card.key] || 0;

            return (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                        {card.label}
                      </p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {value}
                      </p>
                      {mode === 'dsa' && card.id === 'solved' && metrics.totalProblems > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                            {solvedPercentage}% complete
                          </span>
                        </div>
                      )}
                    </div>
                    <div className={`p-3 rounded-lg ${card.bgColor}`}>
                      <Icon className={`h-6 w-6 ${mode === 'dsa' ? 'text-blue-500' : 'text-purple-500'}`} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Topics Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {mode === 'core' ? 'Core Subjects' : 'DSA Topics'}
          </h2>
          <Button
            onClick={() => setShowAddTopic(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Topic
          </Button>
        </div>

        {/* Topics List */}
        {currentTopics.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {currentTopics.map((topic) =>
              mode === 'core' ? (
                <CoreTopicCard
                  key={`core-${topic.id}`}
                  topic={topic}
                  onDelete={handleDeleteTopic}
                  onUpdate={handleUpdateTopic}
                  onDataChange={fetchCoreTopics}
                />
              ) : (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  onDelete={handleDeleteTopic}
                  onUpdate={handleUpdateTopic}
                />
              )
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
            {mode === 'core' ? (
              <BookOpen className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
            ) : (
              <Code2 className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" />
            )}
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
              {mode === 'core' ? 'No Core Subjects' : 'No DSA Topics'}
            </h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {noTopicsMessage}
            </p>
            <Button
              onClick={() => setShowAddTopic(true)}
              className="mt-6"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add {mode === 'core' ? 'Subject' : 'Topic'}
            </Button>
          </div>
        )}
      </div>

      {/* Add Topic Modal */}
      <Modal
        isOpen={showAddTopic}
        onClose={() => {
          setShowAddTopic(false);
          setNewTopicName('');
        }}
        title={`Add New ${mode === 'core' ? 'Core Subject' : 'DSA Topic'}`}
        size="md"
        className="fixed inset-0 flex items-center justify-center p-4 z-50"
      >
        <form onSubmit={handleAddTopic} className="space-y-4">
          <div>
            <label htmlFor="topicName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {mode === 'core' ? 'Subject Name' : 'Topic Name'}
            </label>
            <input
              id="topicName"
              type="text"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              placeholder={mode === 'core' ? 'E.g., Object-Oriented Programming' : 'E.g., Arrays, Linked Lists'}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              required
              autoFocus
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
            <Button type="submit">
              Add {mode === 'core' ? 'Subject' : 'Topic'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Dashboard;
