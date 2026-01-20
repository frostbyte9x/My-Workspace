import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning';
  isLoading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger',
  isLoading = false,
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isLoading) {
      onCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-[#091e42cc] backdrop-blur-sm animate-in fade-in duration-150"
      onClick={handleBackdropClick}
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
          <div className="flex items-start gap-3 flex-1">
            <div
              className={`p-2 rounded-full ${
                variant === 'danger'
                  ? 'bg-[#ffebe6] dark:bg-[#5d1f1a]'
                  : 'bg-[#fff7e6] dark:bg-[#533f04]'
              }`}
            >
              <AlertTriangle
                size={20}
                className={
                  variant === 'danger'
                    ? 'text-[#ae2a19] dark:text-[#fd9891]'
                    : 'text-[#974f0c] dark:text-[#f5cd47]'
                }
              />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-[20px] font-medium text-[#172b4d] dark:text-[#c7d1db] leading-tight">
                {title}
              </h2>
              <p className="text-[14px] text-[#44546f] dark:text-[#8c9bab] mt-2 leading-relaxed">
                {message}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="p-1 -mt-1 -mr-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-3 py-1.5 min-w-[70px] text-[14px] font-medium text-white rounded-[3px] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
              variant === 'danger'
                ? 'bg-[#ae2a19] hover:bg-[#c9372c] dark:bg-[#e34935] dark:hover:bg-[#fd9891]'
                : 'bg-[#974f0c] hover:bg-[#b65c02] dark:bg-[#e2b203] dark:hover:bg-[#f5cd47]'
            }`}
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
            {isLoading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
