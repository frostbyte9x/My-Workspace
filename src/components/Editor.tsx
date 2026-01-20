import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Trash2, ChevronRight, FileText, Clock } from 'lucide-react';
import remarkGfm from 'remark-gfm';
import type { Document } from '../hooks/useApi';
import { useSettings } from '../hooks/useApi'; // Ensure this path matches your file structure


// Page is a Document with type 'page'
type PageDocument = Document & { type: 'page' };

interface EditorProps {
  page: PageDocument;
  folderName: string;
  onSave: (content: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}


const Editor: React.FC<EditorProps> = ({
  page,
  folderName,
  onSave,
  onRename,
  onDelete,
}) => {
    const formatDate = (dateString?: string) => {
      if (!dateString) return '—';

      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';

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

    const formatDateTime = (dateString?: string) => {
      if (!dateString) return '—';

      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';

      return date.toLocaleString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    };

  const [isEditing, setIsEditing] = useState(false);
  const [tempContent, setTempContent] = useState(page.content || '');
  const [tempTitle, setTempTitle] = useState(page.title || '');

  const { settings } = useSettings();

  const userInitial = settings?.username?.trim().charAt(0).toUpperCase() || 'U';
  const displayUsername = settings?.username || 'User';

  useEffect(() => {
    setTempContent(page.content || '');
    setTempTitle(page.title || '');
    setIsEditing(false);
  }, [page.id, page.content, page.title]);

  // Debounce title updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (tempTitle !== page.title) {
        onRename(page.id, tempTitle);
      }
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer);
  }, [tempTitle, page.id, page.title, onRename]);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#161a1d]">
      {/* Confluence-style Header */}
      <header className="h-14 px-6 border-b border-[#dfe1e6] dark:border-[#38414a] flex justify-between items-center shrink-0 bg-white dark:bg-[#161a1d]">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[13px] text-[#44546f] dark:text-[#9fadbc] flex-1 mr-4 min-w-0">
          <span className="shrink-0 hover:text-[#0c66e4] dark:hover:text-[#579dff] cursor-pointer transition-colors font-medium">
            {folderName}
          </span>
          <ChevronRight
            size={14}
            className="shrink-0 text-[#626f86] dark:text-[#8c9bab]"
          />
          <div className="flex items-center gap-2 flex-1 min-w-0 max-w-[500px]">
            <FileText
              size={16}
              className="text-[#626f86] dark:text-[#9fadbc] shrink-0"
            />
            <span className="truncate text-[14px] text-[#172b4d] dark:text-[#b6c2cf] font-medium">
              {tempTitle || 'Untitled page'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {page.last_saved && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-[#44546f] dark:text-[#9fadbc]">
              <Clock size={14} />
              {/* <span className="text-[12px]">Last saved {formatDate(page.last_saved)}</span> */}
              <span className="text-[12px]">
                Last saved {formatDateTime(page.last_saved)}
              </span>
            </div>
          )}

          <button
            onClick={() => onDelete(page.id)}
            className="p-2 text-[#44546f] dark:text-[#9fadbc] hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] hover:text-[#c9372c] dark:hover:text-[#f87168] rounded transition-all"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>

          <div className="w-px h-6 bg-[#dfe1e6] dark:bg-[#38414a] mx-1" />

          <button
            onClick={() => {
              if (isEditing) onSave(tempContent);
              setIsEditing(!isEditing);
            }}
            className="px-3 py-1.5 rounded text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
          >
            {isEditing ? 'Publish' : 'Edit'}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden bg-[#fafbfc] dark:bg-[#161a1d]">
        <div
          className={`h-full overflow-y-auto ${
            isEditing ? 'pt-8' : 'pt-5 pb-12'
          }`}
        >
          <div className="mx-auto px-8">
            <h1 className="mb-3 leading-tight tracking-tight">
              <input
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                placeholder="Untitled page"
                className="w-full bg-transparent outline-none text-[36px] font-bold text-[#172b4d] dark:text-[#c7d1db] placeholder-[#626f86] dark:placeholder-[#738496]"
              />
            </h1>

            {/* Metadata Row */}
            {!isEditing && (
              <div className="flex items-center gap-3 mb-6 pb-5 border-b border-[#dfe1e6] dark:border-[#38414a]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-sm cursor-pointer transition-colors text-[12px] font-semibold">
                    {userInitial}
                  </div>

                  <span className="text-[13px] text-[#44546f] dark:text-[#9fadbc]">
                    Created by{' '}
                    <span className="text-[#172b4d] dark:text-[#b6c2cf] font-medium">
                      {displayUsername}
                    </span>
                  </span>
                </div>
                <span className="text-[#8993a4] dark:text-[#738496]">•</span>
                <span className="text-[13px] text-[#44546f] dark:text-[#9fadbc]">
                  Last edited {formatDate(page.last_saved) || 'just now'}
                </span>
              </div>
            )}

            {/* Content Area */}
            {isEditing ? (
              <div className="flex flex-col gap-4">
                {/* Metadata placeholder to keep layout stable */}
                <div className="flex items-center gap-3 pb-5 border-b border-[#dfe1e6] dark:border-[#38414a]">
                  <div className="w-6 h-6 rounded-full bg-[#091e420f] dark:bg-[#a6c5e229] animate-pulse" />
                  <div className="h-4 w-40 bg-[#091e420f] dark:bg-[#a6c5e229] rounded animate-pulse" />
                </div>

                {/* Editable Body */}
                <textarea
                  value={tempContent}
                  onChange={(e) => setTempContent(e.target.value)}
                  placeholder="Start writing..."
                  className="w-full min-h-[600px] bg-white dark:bg-[#1d2125] text-[#172b4d] dark:text-[#b6c2cf] text-[16px] leading-[1.714] outline-none resize-none placeholder-[#626f8680] dark:placeholder-[#738496] p-4 rounded border border-[#dfe1e6] dark:border-[#38414a] focus:border-[#0c66e4] dark:focus:border-[#579dff] focus:shadow-sm transition-all"
                  style={{
                    fontFamily:
                      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, sans-serif',
                  }}
                />
              </div>
            ) : (
              <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h1:text-[32px] prose-h1:mb-5 prose-h1:mt-8 prose-h2:text-[24px] prose-h2:mb-4 prose-h2:mt-10 prose-h3:text-[20px] prose-h3:mb-3 prose-h3:mt-8 prose-p:text-[16px] prose-p:leading-[1.714] prose-p:text-[#172b4d] dark:prose-p:text-[#b6c2cf] prose-p:mb-5 prose-a:text-[#0c66e4] dark:prose-a:text-[#579dff] prose-a:no-underline hover:prose-a:underline prose-strong:text-[#172b4d] dark:prose-strong:text-[#c7d1db] prose-strong:font-bold prose-code:text-[#c9372c] dark:prose-code:text-[#f87168] prose-code:bg-[#f4f5f7] dark:prose-code:bg-[#282e33] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[14px] prose-code:font-normal prose-code:before:content-[''] prose-code:after:content-[''] prose-pre:bg-[#f4f5f7] dark:prose-pre:bg-[#282e33] prose-pre:border prose-pre:border-[#dfe1e6] dark:prose-pre:border-[#38414a] prose-pre:rounded-lg prose-pre:p-4 prose-ul:my-4 prose-ol:my-4 prose-li:text-[16px] prose-li:leading-[1.714] prose-li:text-[#172b4d] dark:prose-li:text-[#b6c2cf] prose-li:my-1.5">
                {page.content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {page.content}
                  </ReactMarkdown>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <FileText
                      size={56}
                      className="text-[#8993a4] dark:text-[#738496] mb-5 opacity-20"
                    />
                    <p className="text-[16px] text-[#44546f] dark:text-[#9fadbc] mb-2 font-medium">
                      This page is empty
                    </p>
                    <p className="text-[14px] text-[#8993a4] dark:text-[#738496]">
                      Click{' '}
                      <span className="font-semibold text-[#44546f] dark:text-[#9fadbc]">
                        Edit
                      </span>{' '}
                      to start adding content
                    </p>
                  </div>
                )}
              </article>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Editor;
