import { useState, useEffect } from 'react';
import { ApiKey } from '../types';

export const useApiKeys = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all API keys
  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/keys');
      if (response.ok) {
        const data = await response.json();
        // Add default type and usage if not present
        const keysWithDefaults = data.map((key: ApiKey) => ({
          ...key,
          type: key.type || 'dev',
          usage: key.usage || 0,
        }));
        setApiKeys(keysWithDefaults);
      }
    } catch (error) {
      console.error('Error fetching API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApiKeys();
  }, []);

  // Create new API key
  const createApiKey = async (name: string, type: 'dev' | 'prod', monthlyLimit?: number) => {
    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name,
          type,
          monthlyLimit: monthlyLimit || undefined
        }),
      });

      if (response.ok) {
        const newKey = await response.json();
        setApiKeys((prevKeys) => [...prevKeys, { ...newKey, type, usage: 0 }]);
        return { success: true, data: newKey };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Unknown error' };
      }
    } catch (error) {
      console.error('Error creating API key:', error);
      return { success: false, error: 'Failed to create API key. Please try again.' };
    }
  };

  // Update API key
  const updateApiKey = async (id: string, name: string) => {
    try {
      const response = await fetch(`/api/keys/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });

      if (response.ok) {
        const updatedKey = await response.json();
        setApiKeys((prevKeys) => 
          prevKeys.map((k) => 
            k.id === updatedKey.id 
              ? { ...updatedKey, type: k.type, usage: k.usage } 
              : k
          )
        );
        return { success: true, data: updatedKey };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Unknown error' };
      }
    } catch (error) {
      console.error('Error updating API key:', error);
      return { success: false, error: 'Failed to update API key. Please try again.' };
    }
  };

  // Delete API key
  const deleteApiKey = async (id: string) => {
    try {
      const response = await fetch(`/api/keys/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setApiKeys((prevKeys) => prevKeys.filter((k) => k.id !== id));
        return { success: true };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Unknown error' };
      }
    } catch (error) {
      console.error('Error deleting API key:', error);
      return { success: false, error: 'Failed to delete API key. Please try again.' };
    }
  };

  return {
    apiKeys,
    loading,
    fetchApiKeys,
    createApiKey,
    updateApiKey,
    deleteApiKey,
  };
};

