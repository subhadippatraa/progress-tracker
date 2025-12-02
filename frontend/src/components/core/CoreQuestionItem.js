import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Youtube, Edit2, Trash2, BookOpen } from 'lucide-react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';

function CoreQuestionItem({ question, onDelete, onUpdate }) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    question: question.question,
    difficulty: question.difficulty || 'medium',
    shortNote: question.shortNote || '',
    readLink: question.readLink || '',
    youtube1: question.youtube1 || '',
    youtube2: question.youtube2 || '',
  });

  const handleOpenReadLink = () => {
    if (question.readLink) {
      window.open(question.readLink, '_blank');
    }
  };

  const handleUpdate = async () => {
    if (editData.question.trim()) {
      await onUpdate(
        question.id,
        editData.question,
        editData.difficulty,
        editData.shortNote,
        editData.readLink,
        editData.youtube1,
        editData.youtube2,
      );
      setShowEditModal(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Delete this core question?')) {
      onDelete(question.id);
    }
  };

  const difficulty = question.difficulty || 'medium';

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
      >
        <div className="flex flex-col gap-3">
          {/* Question header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h5 className="font-semibold text-gray-900 dark:text-white mb-1">
                {question.question}
              </h5>
              {question.shortNote && (
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                  {question.shortNote}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  difficulty === 'easy'
                    ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    : difficulty === 'hard'
                    ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                }`}
              >
                {difficulty.toUpperCase()}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
                  title="Edit"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
            {question.readLink && (
              <button
                onClick={handleOpenReadLink}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                <BookOpen className="h-3 w-3" />
                Read more
              </button>
            )}
            {question.youtube1 && (
              <button
                onClick={() => window.open(question.youtube1, '_blank')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
              >
                <Youtube className="h-3 w-3" />
                YouTube 1
              </button>
            )}
            {question.youtube2 && (
              <button
                onClick={() => window.open(question.youtube2, '_blank')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
              >
                <Youtube className="h-3 w-3" />
                YouTube 2
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Edit Core Question Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditData({
            question: question.question,
            difficulty: question.difficulty || 'medium',
            shortNote: question.shortNote || '',
            readLink: question.readLink || '',
            youtube1: question.youtube1 || '',
            youtube2: question.youtube2 || '',
          });
        }}
        title="Edit Core Question"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Question"
            type="text"
            value={editData.question}
            onChange={(e) => setEditData({ ...editData, question: e.target.value })}
            required
            autoFocus
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Difficulty
            </label>
            <select
              value={editData.difficulty}
              onChange={(e) => setEditData({ ...editData, difficulty: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <Input
            label="Short Note / Answer"
            type="text"
            value={editData.shortNote}
            onChange={(e) => setEditData({ ...editData, shortNote: e.target.value })}
          />
          <Input
            label="Read More Link"
            type="url"
            value={editData.readLink}
            onChange={(e) => setEditData({ ...editData, readLink: e.target.value })}
            placeholder="https://..."
          />
          <Input
            label="YouTube Link 1"
            type="url"
            value={editData.youtube1}
            onChange={(e) => setEditData({ ...editData, youtube1: e.target.value })}
            placeholder="https://youtube.com/..."
          />
          <Input
            label="YouTube Link 2"
            type="url"
            value={editData.youtube2}
            onChange={(e) => setEditData({ ...editData, youtube2: e.target.value })}
            placeholder="https://youtube.com/..."
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowEditModal(false);
                setEditData({
                  question: question.question,
                  difficulty: question.difficulty || 'medium',
                  shortNote: question.shortNote || '',
                  readLink: question.readLink || '',
                  youtube1: question.youtube1 || '',
                  youtube2: question.youtube2 || '',
                });
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdate}>
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default CoreQuestionItem;


