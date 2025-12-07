'use client';

import { useState, FormEvent, useEffect } from 'react';
import { ApiKey } from '../types';

interface EditKeyModalProps {
  editingKey: ApiKey | null;
  onClose: () => void;
  onUpdate: (id: string, name: string) => Promise<{ success: boolean; error?: string }>;
}

export default function EditKeyModal({ editingKey, onClose, onUpdate }: EditKeyModalProps) {
  const [formName, setFormName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingKey) {
      setFormName(editingKey.name);
    }
  }, [editingKey]);

  if (!editingKey) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const result = await onUpdate(editingKey.id, formName.trim());
    setIsSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      alert(`Failed to update API key: ${result.error || 'Unknown error'}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-lg p-6 z-10">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-black dark:text-white mb-2">
          Edit API Key
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          Update the name for this API key.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Key Name */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Key Name — A unique name to identify this key
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Key Name"
              className="w-full px-4 py-2.5 border-2 border-purple-500 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
              required
              autoFocus
              disabled={isSubmitting}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

