import { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Copy,
  Edit2,
  Trash2,
  Lock,
  ExternalLink,
  Save,
  X,
  Key,
} from 'lucide-react';
import { useCredentials } from '../hooks/useApi';
import type { Credential } from '../hooks/useApi';

const CredentialManager = () => {
  const {
    credentials,
    loading,
    createCredential,
    updateCredential,
    deleteCredential,
  } = useCredentials();

  const [searchQuery, setSearchQuery] = useState('');
  const [showPassword, setShowPassword] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; show: boolean }>({
    message: '',
    show: false,
  });
  const [formData, setFormData] = useState({
    appName: '',
    appLink: '',
    username: '',
    password: '',
    notes: '',
  });

  const handleCreate = async () => {
    if (!formData.appName || !formData.username || !formData.password) return;

    try {
      await createCredential({
        id: `c-${Date.now()}`,
        appName: formData.appName,
        appLink: formData.appLink,
        username: formData.username,
        password: formData.password,
        notes: formData.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      resetForm();
      setIsCreating(false);
      showToast('Credential created successfully');
    } catch (error) {
      console.error('Failed to create credential:', error);
      showToast('Failed to create credential');
    }
  };

  const handleUpdate = async () => {
    if (
      !editingId ||
      !formData.appName ||
      !formData.username ||
      !formData.password
    )
      return;

    try {
      await updateCredential(editingId, {
        appName: formData.appName,
        appLink: formData.appLink,
        username: formData.username,
        password: formData.password,
        notes: formData.notes,
        updatedAt: new Date().toISOString(),
      });

      resetForm();
      setEditingId(null);
      setIsCreating(false);
      showToast('Credential updated successfully');
    } catch (error) {
      console.error('Failed to update credential:', error);
      showToast('Failed to update credential');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this credential?')) {
      try {
        await deleteCredential(id);
        showToast('Credential deleted successfully');
      } catch (error) {
        console.error('Failed to delete credential:', error);
        showToast('Failed to delete credential');
      }
    }
  };

  const handleEdit = (cred: Credential) => {
    setFormData({
      appName: cred.app_name,
      appLink: cred.app_link || '',
      username: cred.username,
      password: cred.password,
      notes: cred.notes || '',
    });
    setEditingId(cred.id);
    setIsCreating(true);
  };

  const resetForm = () => {
    setFormData({
      appName: '',
      appLink: '',
      username: '',
      password: '',
      notes: '',
    });
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPassword((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard`);
  };

  const showToast = (message: string) => {
    setToast({ message, show: true });
    setTimeout(() => setToast({ message: '', show: false }), 2500);
  };

  const filteredCredentials = credentials.filter(
    (cred) =>
      cred.app_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cred.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-[#fafbfc] dark:bg-[#22272b] items-center justify-center">
        <div className="text-[#626f86] dark:text-[#738496]">
          Loading credentials...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#fafbfc] dark:bg-[#22272b]">
      {/* Header */}
      <header className="h-14 px-6 border-b border-[#dfe1e6] dark:border-[#38414a] flex justify-between items-center shrink-0 bg-white dark:bg-[#161a1d]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded shadow-sm cursor-pointer transition-colors">
            <Key size={18} />
          </div>

          <h1 className="text-lg font-bold text-[#172b4d] dark:text-[#c7d1db]">
            Credential Manager
          </h1>
        </div>

        <button
          onClick={() => {
            resetForm();
            setEditingId(null);
            setIsCreating(true);
          }}
          className="px-3 py-1.5 rounded text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
        >
          <Plus size={16} />
          Add Credential
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto dark:bg-[#161a1d]">
        <div className="max-w-10xl mx-auto p-6">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <input
                type="text"
                placeholder="Search credentials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1d2125] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[13px] text-[#172b4d] dark:text-[#b6c2cf] placeholder-[#626f86] dark:placeholder-[#738496] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
              />
              <div className="absolute left-3 top-2.5 text-[#626f86] dark:text-[#738496]">
                <Search size={16} />
              </div>
            </div>
          </div>

          {/* Create/Edit Form */}
          {isCreating && (
            <div className="mb-6 bg-white dark:bg-[#1d2125] border border-[#dfe1e6] dark:border-[#38414a] rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#172b4d] dark:text-[#c7d1db]">
                  {editingId ? 'Edit Credential' : 'New Credential'}
                </h2>
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] rounded transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] mb-1.5">
                    App Name *
                  </label>
                  <input
                    type="text"
                    value={formData.appName}
                    onChange={(e) =>
                      setFormData({ ...formData, appName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[14px] text-[#172b4d] dark:text-[#b6c2cf] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
                    placeholder="e.g., GitHub"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] mb-1.5">
                    App Link
                  </label>
                  <input
                    type="url"
                    value={formData.appLink}
                    onChange={(e) =>
                      setFormData({ ...formData, appLink: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[14px] text-[#172b4d] dark:text-[#b6c2cf] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
                    placeholder="https://github.com"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] mb-1.5">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[14px] text-[#172b4d] dark:text-[#b6c2cf] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
                    placeholder="your-username"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] mb-1.5">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[14px] text-[#172b4d] dark:text-[#b6c2cf] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] mb-1.5">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full px-3 py-2 bg-white dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[14px] text-[#172b4d] dark:text-[#b6c2cf] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all resize-none"
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={editingId ? handleUpdate : handleCreate}
                  disabled={
                    !formData.appName ||
                    !formData.username ||
                    !formData.password
                  }
                  className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-white bg-[#0c66e4] hover:bg-[#0055cc] disabled:bg-[#091e4224] dark:disabled:bg-[#a1bdd914] disabled:text-[#091e424f] dark:disabled:text-[#626f86] rounded-[3px] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Save size={16} />
                  {editingId ? 'Update' : 'Save'}
                </button>
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className="px-4 py-2 rounded text-[13px] font-medium text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] border border-[#dfe1e6] dark:border-[#38414a] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Credentials List */}
          {filteredCredentials.length === 0 ? (
            <div className="bg-white dark:bg-[#1d2125] border border-[#dfe1e6] dark:border-[#38414a] rounded-lg p-12 text-center">
              <Lock
                size={48}
                className="mx-auto mb-4 text-[#8993a4] dark:text-[#738496] opacity-30"
              />
              <p className="text-[16px] text-[#44546f] dark:text-[#9fadbc] mb-2 font-medium">
                {searchQuery ? 'No credentials found' : 'No credentials yet'}
              </p>
              <p className="text-[14px] text-[#8993a4] dark:text-[#738496]">
                {searchQuery
                  ? 'Try a different search term'
                  : 'Click "Add Credential" to get started'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              {filteredCredentials.map((cred) => (
                <div
                  key={cred.id}
                  className="bg-white dark:bg-[#1d2125] border border-[#dfe1e6] dark:border-[#38414a] rounded-lg p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-[16px] font-bold text-[#172b4d] dark:text-[#c7d1db] truncate">
                          {cred.app_name}
                        </h3>
                        {cred.app_link && (
                          <a
                            href={cred.app_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#0c66e4] dark:text-[#579dff] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] rounded p-0.5 transition-colors"
                            title="Open link"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                      <p className="text-[13px] text-[#8993a4] dark:text-[#738496]">
                        Updated {formatDate(cred.updated_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      {cred.app_link && (
                        <button
                          onClick={() => copyToClipboard(cred.app_link, 'Link')}
                          className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] rounded transition-colors"
                          title="Copy link"
                        >
                          <Copy size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(cred)}
                        className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(cred.id)}
                        className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] hover:text-[#c9372c] dark:hover:text-[#f87168] rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-[#f7f8f9] dark:bg-[#22272b] px-3 py-2 rounded">
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-[#8993a4] dark:text-[#738496] uppercase font-medium mb-0.5">
                          Username
                        </p>
                        <p className="text-[14px] text-[#172b4d] dark:text-[#b6c2cf] truncate">
                          {cred.username}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          copyToClipboard(cred.username, 'Username')
                        }
                        className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-white dark:hover:bg-[#1d2125] rounded transition-colors ml-2"
                        title="Copy username"
                      >
                        <Copy size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between bg-[#f7f8f9] dark:bg-[#22272b] px-3 py-2 rounded">
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-[#8993a4] dark:text-[#738496] uppercase font-medium mb-0.5">
                          Password
                        </p>
                        <p className="text-[14px] text-[#172b4d] dark:text-[#b6c2cf] font-mono">
                          {showPassword[cred.id]
                            ? cred.password
                            : '••••••••••••'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={() => togglePasswordVisibility(cred.id)}
                          className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-white dark:hover:bg-[#1d2125] rounded transition-colors"
                          title={
                            showPassword[cred.id]
                              ? 'Hide password'
                              : 'Show password'
                          }
                        >
                          {showPassword[cred.id] ? (
                            <EyeOff size={14} />
                          ) : (
                            <Eye size={14} />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            copyToClipboard(cred.password, 'Password')
                          }
                          className="p-1.5 text-[#44546f] dark:text-[#9fadbc] hover:bg-white dark:hover:bg-[#1d2125] rounded transition-colors"
                          title="Copy password"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>

                    {cred.notes && (
                      <div className="bg-[#f7f8f9] dark:bg-[#22272b] px-3 py-2 rounded">
                        <p className="text-[11px] text-[#8993a4] dark:text-[#738496] uppercase font-medium mb-0.5">
                          Notes
                        </p>
                        <p className="text-[13px] text-[#172b4d] dark:text-[#b6c2cf] whitespace-pre-wrap">
                          {cred.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-[#172b4d] dark:bg-[#1d2125] text-white px-5 py-2.5 rounded-lg shadow-lg border border-[#091e4224] dark:border-[#38414a] flex items-center gap-2">
            <svg
              className="w-4 h-4 text-[#00875a] dark:text-[#4bce97]"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-[13px] font-medium">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CredentialManager;
