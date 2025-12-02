import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './components/Login';
import TopNav from './components/layout/TopNav';
import SideNav from './components/layout/SideNav';
import Dashboard from './components/Dashboard';
import Roadmaps from './components/Roadmaps';
import TopicsView from './components/views/TopicsView';
import CoreTopicsView from './components/views/CoreTopicsView';
import SubtopicsView from './components/views/SubtopicsView';
import StatsView from './components/views/StatsView';
import './App.css';
import { API_BASE_URL } from './config';

axios.defaults.withCredentials = true;

function App() {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/check`);
      if (response.data.authenticated) {
        setAuthenticated(true);
        setUsername(response.data.username);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (user) => {
    setAuthenticated(true);
    setUsername(user);
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE_URL}/auth/logout`);
      setAuthenticated(false);
      setUsername('');
      setActiveView('dashboard');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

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
    <ThemeProvider>
      <div className="App min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        {authenticated ? (
          <div className="flex h-screen overflow-hidden">
            <SideNav
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              activeView={activeView}
              onNavigate={setActiveView}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
              <TopNav
                onMenuClick={() => setSidebarOpen(!sidebarOpen)}
                username={username}
                onLogout={handleLogout}
              />
              <main className="flex-1 overflow-y-auto">
                {activeView === 'dashboard' && (
                  <Dashboard
                    username={username}
                    onLogout={handleLogout}
                  />
                )}
                {activeView === 'roadmaps' && <Roadmaps />}
                {activeView === 'topics' && <TopicsView />}
                {activeView === 'core-topics' && <CoreTopicsView />}
                {activeView === 'subtopics' && <SubtopicsView />}
                {activeView === 'stats' && <StatsView />}
              </main>
            </div>
          </div>
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;
