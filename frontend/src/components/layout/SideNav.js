import React from 'react';
import { LayoutDashboard, BookOpen, Layers, FileText, BarChart3, Target, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'roadmaps', label: 'Roadmaps', icon: Target },
  { 
    type: 'section',
    label: 'DSA',
    items: [
      { id: 'topics', label: 'DSA Topics', icon: BookOpen },
      { id: 'subtopics', label: 'DSA Subtopics', icon: Layers },
    ]
  },
  { 
    type: 'section',
    label: 'Core Subjects',
    items: [
      { id: 'core-topics', label: 'Core Subjects', icon: BookOpen },
    ]
  },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
];

function SideNav({ isOpen, onClose, activeView, onNavigate }) {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 lg:relative lg:z-auto lg:translate-x-0"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 lg:hidden">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Menu</h2>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <X className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
              
              <nav className="p-4 space-y-6">
                {navItems.map((item, index) => {
                  if (item.type === 'section') {
                    return (
                      <div key={`section-${index}`} className="space-y-2">
                        <h3 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          {item.label}
                        </h3>
                        <div className="space-y-1">
                          {item.items.map((navItem) => {
                            const Icon = navItem.icon;
                            const isActive = activeView === navItem.id;
                            
                            return (
                              <button
                                key={navItem.id}
                                onClick={() => {
                                  onNavigate(navItem.id);
                                  onClose();
                                }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                                  isActive
                                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                                }`}
                              >
                                <Icon className="h-5 w-5" />
                                <span className="font-medium">{navItem.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                  
                  // Regular navigation item
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
            {/* Desktop sidebar - always visible */}
      <div className="hidden lg:block w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
        <nav className="p-4 space-y-6">
          {navItems.map((item, index) => {
            if (item.type === 'section') {
              return (
                <div key={`section-${index}`} className="space-y-2">
                  <h3 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {item.label}
                  </h3>
                  <div className="space-y-1">
                    {item.items.map((navItem) => {
                      const Icon = navItem.icon;
                      const isActive = activeView === navItem.id;
                      
                      return (
                        <button
                          key={navItem.id}
                          onClick={() => onNavigate(navItem.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                            isActive
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="font-medium">{navItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }
            
            // Regular navigation item
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}

export default SideNav;

