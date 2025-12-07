'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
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

function ProtectedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const apiKey = searchParams.get('apiKey');

  useEffect(() => {
    const validateKey = async () => {
      if (!apiKey) {
        // If no API key in URL, redirect to playground
        router.push('/playground');
        return;
      }

      setIsValidating(true);
      const valid = await validateApiKey(apiKey);
      setIsValid(valid);
      setIsValidating(false);
      
      if (!valid) {
        // If invalid, redirect to playground with error parameter
        router.push('/playground?error=true');
        return;
      }
      
      setShowNotification(true);

      // Auto-hide notification after 5 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000);

      return () => clearTimeout(timer);
    };

    validateKey();
  }, [apiKey, router]);

  const handleCloseNotification = () => {
    setShowNotification(false);
  };

  if (isValidating) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white mx-auto mb-4"></div>
          <p className="text-black dark:text-white">Validating API key...</p>
        </div>
      </div>
    );
  }


  // If valid, show the protected page content
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl p-8">
          <h1 className="text-2xl font-bold text-black dark:text-white mb-4">
            Protected Page
          </h1>
          
          <div className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-600 dark:text-green-400 font-medium">
                ✓ API Key validated successfully. You have access to this protected area.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Popup */}
      {isValid && (
        <Notification
          message="Valid API key, /protected can be accessed"
          type="success"
          isVisible={showNotification}
          onClose={handleCloseNotification}
        />
      )}
    </div>
  );
}

export default function ProtectedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white mx-auto mb-4"></div>
          <p className="text-black dark:text-white">Loading...</p>
        </div>
      </div>
    }>
      <ProtectedContent />
    </Suspense>
  );
}

