'use client';

import { useState } from 'react';
import { useApiKeys } from './hooks/useApiKeys';
import { useClipboard } from './hooks/useClipboard';
import { ApiKey } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ApiUsageSection from './components/ApiUsageSection';
import ApiKeysTable from './components/ApiKeysTable';
import CreateApiKeyModal from './components/CreateApiKeyModal';
import EditKeyModal from './components/EditKeyModal';
import Toast from './components/Toast';
import DeleteConfirm from './components/DeleteConfirm';

export default function DashboardsPage() {
  // UI State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingKey, setEditingKey] = useState<ApiKey | null>(null);
  const [showKey, setShowKey] = useState<{ [key: string]: boolean }>({});
  const [payAsYouGo, setPayAsYouGo] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Custom Hooks
  const { apiKeys, loading, createApiKey, updateApiKey, deleteApiKey } = useApiKeys();
  const { copiedId, showToast, copyToClipboard } = useClipboard();

  // Handlers
  const handleCreate = async (name: string, type: 'dev' | 'prod', monthlyLimit?: number) => {
    const result = await createApiKey(name, type, monthlyLimit);
    if (result.success) {
      setShowCreateModal(false);
    }
    return result;
  };

  const handleUpdate = async (id: string, name: string) => {
    const result = await updateApiKey(id, name);
    if (result.success) {
      setEditingKey(null);
    }
    return result;
  };

  const handleDelete = async (id: string) => {
    const result = await deleteApiKey(id);
    if (result.success) {
      setDeleteConfirmId(null);
    } else {
      alert(`Failed to delete API key: ${result.error || 'Unknown error'}`);
      setDeleteConfirmId(null);
    }
  };

  const handleCopy = (key: string, id: string) => {
    copyToClipboard(key, id);
  };

  const toggleKeyVisibility = (id: string) => {
    setShowKey((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const startEdit = (key: ApiKey) => {
    setEditingKey(key);
    setShowCreateModal(false);
  };

  const showDeleteConfirm = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleOpenCreateModal = () => {
    setShowCreateModal(true);
    setEditingKey(null);
  };

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <main className="flex-1 bg-zinc-50 dark:bg-black overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Header
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen(true)}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />

            {/* API Usage Section */}
            <ApiUsageSection
              payAsYouGo={payAsYouGo}
              onPayAsYouGoChange={setPayAsYouGo}
            />

            {/* API Keys Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-black dark:text-white">API Keys</h2>
                <button
                  onClick={handleOpenCreateModal}
                  className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                >
                  +
                </button>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                The key is used to authenticate your requests to the{' '}
                <a href="#" className="underline">Research API</a>. To learn more, see the{' '}
                <a href="#" className="underline">documentation page</a>.
              </p>

              {/* API Keys Table */}
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-zinc-600 dark:text-zinc-400">Loading...</p>
                </div>
              ) : apiKeys.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <p className="text-zinc-600 dark:text-zinc-400 mb-4">No API keys yet. Create your first one!</p>
                </div>
              ) : (
                <ApiKeysTable
                  apiKeys={apiKeys}
                  showKey={showKey}
                  copiedId={copiedId}
                  onToggleKeyVisibility={toggleKeyVisibility}
                  onCopy={handleCopy}
                  onEdit={startEdit}
                  onDelete={showDeleteConfirm}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modals and Overlays */}
      <CreateApiKeyModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreate}
      />

      <EditKeyModal
        editingKey={editingKey}
        onClose={() => setEditingKey(null)}
        onUpdate={handleUpdate}
      />

      <Toast
        message="API key copied to clipboard!"
        isVisible={showToast}
      />

      <DeleteConfirm
        isVisible={!!deleteConfirmId}
        onCancel={() => setDeleteConfirmId(null)}
        onConfirm={() => deleteConfirmId && handleDelete(deleteConfirmId)}
      />
    </div>
  );
}
