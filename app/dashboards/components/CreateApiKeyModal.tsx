'use client';

import { useState, FormEvent } from 'react';
import { KeyType } from '../types';

interface CreateApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, type: KeyType, monthlyLimit?: number) => Promise<{ success: boolean; error?: string }>;
}

export default function CreateApiKeyModal({ isOpen, onClose, onCreate }: CreateApiKeyModalProps) {
  const [formName, setFormName] = useState('');
  const [keyType, setKeyType] = useState<KeyType>('dev');
  const [limitMonthlyUsage, setLimitMonthlyUsage] = useState(false);
  const [monthlyLimit, setMonthlyLimit] = useState(1000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const result = await onCreate(
      formName.trim(),
      keyType,
      limitMonthlyUsage ? monthlyLimit : undefined
    );

    setIsSubmitting(false);

    if (result.success) {
      resetForm();
      onClose();
    } else {
      alert(`Failed to create API key: ${result.error || 'Unknown error'}`);
    }
  };

  const resetForm = () => {
    setFormName('');
    setKeyType('dev');
    setLimitMonthlyUsage(false);
    setMonthlyLimit(1000);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      ></div>
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-zinc-900 rounded-lg shadow-xl w-full max-w-lg p-6 z-10">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-black dark:text-white mb-2">
          Create a new API key
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          Enter a name and limit for the new API key.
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

          {/* Key Type */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
              Key Type — Choose the environment for this key
            </label>
            <div className="space-y-3">
              {/* Development Option */}
              <label
                className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  keyType === 'dev'
                    ? 'border-purple-500 bg-zinc-100 dark:bg-zinc-800'
                    : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center mt-0.5">
                  <input
                    type="radio"
                    name="keyType"
                    value="dev"
                    checked={keyType === 'dev'}
                    onChange={(e) => setKeyType(e.target.value as KeyType)}
                    className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    <span className={`font-semibold ${keyType === 'dev' ? 'text-black dark:text-white' : 'text-zinc-600 dark:text-zinc-400'}`}>
                      Development
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-500">
                    Rate limited to 100 requests/minute
                  </p>
                </div>
              </label>

              {/* Production Option */}
              <label
                className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                  keyType === 'prod'
                    ? 'border-purple-500 bg-zinc-100 dark:bg-zinc-800'
                    : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center mt-0.5">
                  <input
                    type="radio"
                    name="keyType"
                    value="prod"
                    checked={keyType === 'prod'}
                    onChange={(e) => setKeyType(e.target.value as KeyType)}
                    className="w-5 h-5 text-purple-600 focus:ring-purple-500"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className={`w-5 h-5 ${keyType === 'prod' ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-400 dark:text-zinc-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span className={`font-semibold ${keyType === 'prod' ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-500'}`}>
                      Production
                    </span>
                  </div>
                  <p className={`text-sm ${keyType === 'prod' ? 'text-zinc-500 dark:text-zinc-500' : 'text-zinc-400 dark:text-zinc-500'}`}>
                    Rate limited to 1,000 requests/minute
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Limit Monthly Usage */}
          <div className="mb-6">
            <label className="flex items-center gap-2 mb-3 cursor-pointer">
              <input
                type="checkbox"
                checked={limitMonthlyUsage}
                onChange={(e) => setLimitMonthlyUsage(e.target.checked)}
                className="w-4 h-4 text-purple-600 focus:ring-purple-500 rounded border-zinc-300 dark:border-zinc-600"
                disabled={isSubmitting}
              />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Limit monthly usage*
              </span>
            </label>
            <input
              type="number"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(Number(e.target.value))}
              disabled={!limitMonthlyUsage || isSubmitting}
              className={`w-full px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                !limitMonthlyUsage ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            />
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
            * If the combined usage of all your keys exceeds your account's allocated usage limit (plan, add-ons, and any pay-as-you-go limit), all requests will be rejected.
          </p>

          {/* Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={handleClose}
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
              {isSubmitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

