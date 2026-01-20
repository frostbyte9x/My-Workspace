// src/components/SettingsModal.tsx
import React, { useState, useEffect, useRef } from 'react';
import { X, User } from 'lucide-react';
import { useSettings } from '../hooks/useApi';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, loading: apiLoading } = useSettings();
  const [username, setUsername] = useState(settings.username || '');
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync and Focus logic
  useEffect(() => {
    if (isOpen) {
      setUsername(settings.username || '');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, settings.username]);

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isSaving, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await updateSettings({ username: username.trim() });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-[#091e42cc] backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && !isSaving && onClose()}
    >
      <div
        className="bg-white dark:bg-[#22272b] w-full max-w-[440px] mx-4 rounded-[3px] animate-in zoom-in-95 duration-150"
        style={{
          boxShadow:
            '0 8px 16px -4px rgba(9, 30, 66, 0.25), 0 0 1px rgba(9, 30, 66, 0.31)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h2 className="text-[20px] font-medium text-[#172b4d] dark:text-[#c7d1db] leading-tight">
              User settings
            </h2>
            <p className="text-[13px] text-[#44546f] dark:text-[#8c9bab] mt-1">
              Update your profile information and preferences
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="p-1 -mt-1 -mr-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 pb-6">
          <div className="space-y-1.5">
            <label className="block text-[12px] font-semibold text-[#44546f] dark:text-[#9fadbc] mb-1">
              Display Name{' '}
              <span className="text-[#ae2a19] dark:text-[#fd9891]">*</span>
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                disabled={isSaving}
                className="w-full px-3 py-2 bg-[#fafbfc] dark:bg-[#1d2125] border-2 border-[#dfe1e6] dark:border-[#38414a] rounded-[3px] text-[14px] text-[#172b4d] dark:text-[#c7d1db] hover:bg-white dark:hover:bg-[#22272b] focus:bg-white dark:focus:bg-[#22272b] focus:border-[#0c66e4] dark:focus:border-[#579dff] outline-none transition-all"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!username.trim() || isSaving}
              className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-white bg-[#0c66e4] hover:bg-[#0055cc] disabled:bg-[#091e4224] dark:disabled:bg-[#a1bdd914] disabled:text-[#091e424f] dark:disabled:text-[#626f86] disabled:cursor-not-allowed rounded-[3px] transition-all flex items-center justify-center gap-2"
            >
              {isSaving && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              )}
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;
