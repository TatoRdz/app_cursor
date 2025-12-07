'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Notification from '../components/Notification';

async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    // Validate the full API key by checking if it exists in the database
    const response = await fetch('/api/validate-key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ apiKey }),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    return data.valid === true;
  } catch (error) {
    console.error('Error validating API key:', error);
    return false;
  }
}

export default function PlaygroundPage() {
  const [apiKey, setApiKey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationType, setNotificationType] = useState<'success' | 'error'>('error');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;

    setIsSubmitting(true);
    
    // Validate the API key
    const isValid = await validateApiKey(apiKey);
    
    if (!isValid) {
      // Show error popup on the same page
      setNotificationType('error');
      setShowNotification(true);
      setIsSubmitting(false);
      
      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
      return;
    }
    
    // If valid, navigate to protected page
    router.push(`/protected?apiKey=${encodeURIComponent(apiKey)}`);
  };

  const handleCloseNotification = () => {
    setShowNotification(false);
  };

  return (
    <>
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
              API Playground
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Enter your API key to access the protected area
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label 
                htmlFor="apiKey" 
                className="block text-sm font-medium text-black dark:text-white mb-2"
              >
                API Key
              </label>
              <input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
                className="w-full px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-black dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !apiKey.trim()}
              className="w-full px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>

      {/* Notification Popup */}
      <Notification
        message={notificationType === 'error' ? 'Invalid API key' : 'Valid API key, /protected can be accessed'}
        type={notificationType}
        isVisible={showNotification}
        onClose={handleCloseNotification}
      />
    </>
  );
}

