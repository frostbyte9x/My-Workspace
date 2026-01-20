import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface FolderModalProps {
  isOpen: boolean;
  mode: 'create' | 'rename' | 'space';
  initialValue: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
  isLoading?: boolean;
}

const FolderModal: React.FC<FolderModalProps> = ({
  isOpen,
  mode,
  initialValue,
  onClose,
  onSubmit,
  isLoading = false,
}) => {
  const [name, setName] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialValue);
      // Focus and select text after animation
      setTimeout(() => {
        inputRef.current?.focus();
        if (initialValue) {
          inputRef.current?.select();
        }
      }, 100);
    }
  }, [isOpen, initialValue]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const titles = {
    create: 'Create folder',
    rename: 'Rename folder',
    space: 'Create space',
  };

  const descriptions = {
    create: 'Create a new folder to organize your pages',
    rename: 'Enter a new name for this folder',
    space: 'Create a new space to organize your content',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && !isLoading) {
      onSubmit(name.trim());
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-[#091e42cc] backdrop-blur-sm animate-in fade-in duration-150"
      onClick={handleBackdropClick}
    >
      {/* Modal Container with Confluence shadow */}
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
              {titles[mode]}
            </h2>
            <p className="text-[13px] text-[#44546f] dark:text-[#8c9bab] mt-1">
              {descriptions[mode]}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 -mt-1 -mr-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 pb-6">
          <div className="space-y-1.5">
            <label
              htmlFor="folder-name"
              className="block text-[12px] font-semibold text-[#44546f] dark:text-[#9fadbc] mb-1"
            >
              Name <span className="text-[#ae2a19] dark:text-[#fd9891]">*</span>
            </label>
            <input
              ref={inputRef}
              id="folder-name"
              type="text"
              disabled={isLoading}
              className="w-full px-3 py-2 bg-[#fafbfc] dark:bg-[#1d2125] border-2 border-[#dfe1e6] dark:border-[#38414a] rounded-[3px] text-[14px] text-[#172b4d] dark:text-[#c7d1db] hover:bg-white dark:hover:bg-[#22272b] focus:bg-white dark:focus:bg-[#22272b] focus:border-[#0c66e4] dark:focus:border-[#579dff] outline-none transition-all placeholder-[#626f86] dark:placeholder-[#738496] disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder={
                mode === 'space' ? 'Enter space name' : 'Enter folder name'
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
            />
            {name.length > 200 && (
              <p className="text-[11px] text-[#626f86] dark:text-[#738496] mt-1">
                {255 - name.length} characters remaining
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || isLoading}
              className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-white bg-[#0c66e4] hover:bg-[#0055cc] disabled:bg-[#091e4224] dark:disabled:bg-[#a1bdd914] disabled:text-[#091e424f] dark:disabled:text-[#626f86] disabled:cursor-not-allowed rounded-[3px] transition-all flex items-center justify-center gap-2"
            >
              {isLoading && (
                <svg
                  className="animate-spin h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              )}
              {isLoading
                ? 'Saving...'
                : mode === 'rename'
                ? 'Rename'
                : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FolderModal;
