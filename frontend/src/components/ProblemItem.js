import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Edit2, Trash2, CheckCircle2, RotateCcw } from 'lucide-react';
import Toggle from './ui/Toggle';
import Modal from './ui/Modal';
import Input from './ui/Input';
import Button from './ui/Button';

function ProblemItem({ problem, onDelete, onUpdate, onStatusChange }) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({
    name: problem.name,
    hiddenLink: problem.hiddenLink,
    notes: problem.notes || '',
    difficulty: problem.difficulty || 'medium',
  });

  const handleOpenLink = () => {
    window.open(problem.hiddenLink, '_blank');
  };

  const handleUpdate = async () => {
    if (editData.name.trim() && editData.hiddenLink.trim()) {
      await onUpdate(
        problem.id,
        editData.name,
        editData.hiddenLink,
        editData.notes,
        editData.difficulty,
      );
      setShowEditModal(false);
    }
  };

  const handleSolvedChange = (e) => {
    onStatusChange(problem.id, e.target.checked, problem.revise === 1);
  };

  const handleReviseChange = (e) => {
    onStatusChange(problem.id, problem.solved === 1, e.target.checked);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this problem?')) {
      onDelete(problem.id);
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
      >
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <button
              onClick={handleOpenLink}
              className="group flex items-center gap-2 text-left mb-2"
            >
              <h5 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                {problem.name}
              </h5>
              <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex-shrink-0" />
            </button>
            {problem.notes && (
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {problem.notes}
              </p>
            )}
            {/* Difficulty badge */}
            <div className="mt-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  (problem.difficulty || 'medium') === 'easy'
                    ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                    : (problem.difficulty || 'medium') === 'hard'
                    ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                }`}
              >
                {(problem.difficulty || 'medium').toUpperCase()}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="flex flex-col gap-3">
              <Toggle
                checked={problem.solved === 1}
                onChange={handleSolvedChange}
                label={
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className={`h-4 w-4 ${problem.solved === 1 ? 'text-green-500' : 'text-gray-400'}`} />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Solved
                    </span>
                  </div>
                }
              />
              <Toggle
                checked={problem.revise === 1}
                onChange={handleReviseChange}
                label={
                  <div className="flex items-center gap-1.5">
                    <RotateCcw className={`h-4 w-4 ${problem.revise === 1 ? 'text-yellow-500' : 'text-gray-400'}`} />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Revise
                    </span>
                  </div>
                }
              />
            </div>
            
            <div className="flex items-center gap-1 border-l border-gray-200 dark:border-gray-700 pl-4">
              <button
                onClick={() => {
                  setEditData({
                    name: problem.name,
                    hiddenLink: problem.hiddenLink,
                    notes: problem.notes || ''
                  });
                  setShowEditModal(true);
                }}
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
      </motion.div>

      {/* Edit Problem Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditData({
            name: problem.name,
            hiddenLink: problem.hiddenLink,
            notes: problem.notes || '',
            difficulty: problem.difficulty || 'medium',
          });
        }}
        title="Edit Problem"
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Problem Name"
            type="text"
            value={editData.name}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
            required
            autoFocus
          />
          <Input
            label="Problem URL"
            type="url"
            value={editData.hiddenLink}
            onChange={(e) => setEditData({ ...editData, hiddenLink: e.target.value })}
            required
          />
          <Input
            label="Notes (Optional)"
            type="text"
            value={editData.notes}
            onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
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
          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowEditModal(false);
                setEditData({ name: problem.name, hiddenLink: problem.hiddenLink, notes: problem.notes || '' });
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

export default ProblemItem;
