import { useState, useEffect, useCallback } from 'react';
import NavBar from './components/NavBar';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import CredentialManager from './components/CredentialManager';
import FolderModal from './components/RenameDialog';
import ConfirmDialog from './components/ConfirmDialog';
import { FileText } from 'lucide-react';
import { useDocuments, useSettings } from './hooks/useApi';
import type { Document } from './hooks/useApi';

// Legacy type aliases for compatibility
export type Page = Document & { type: 'page' };
export type Folder = Document & { type: 'folder' };
export type Space = Document & { type: 'section' };

function App() {
  // Use API hooks
  const {
    documents: spaces,
    loading: spacesLoading,
    createDocument,
    updateDocument,
    deleteDocument,
  } = useDocuments();
  const { settings, updateSettings } = useSettings();

  const [activePageId, setActivePageId] = useState<string>('');
  const [showCredentials, setShowCredentials] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [isResizing, setIsResizing] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    mode: 'create' | 'rename' | 'space';
    spaceId?: string;
    folderId?: string;
    initialValue: string;
  }>({ isOpen: false, mode: 'space', initialValue: '' });

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Initialize dark mode from settings
  // useEffect(() => {
  //   if (settings.theme) {
  //     setDarkMode(settings.theme === 'dark');
  //   }
  // }, [settings.theme]);

  // // Handle dark mode changes
  // useEffect(() => {
  //   document.documentElement.classList.toggle('dark', darkMode);
  //   updateSettings({ theme: darkMode ? 'dark' : 'light' });
  // }, [darkMode]);

  useEffect(() => {
    if (settings.theme) {
      setDarkMode(settings.theme === 'dark');
    }
  }, [settings.theme]);

  // 2. Only apply the visual change here
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    // REMOVED: updateSettings(...) call from here
  }, [darkMode]);

  // --- Sidebar Resizing ---
  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => setIsResizing(false), []);

  const resize = useCallback(
    (e: MouseEvent) => {
      if (isResizing) {
        const newWidth = e.clientX;
        if (newWidth > 180 && newWidth < 500) setSidebarWidth(newWidth);
      }
    },
    [isResizing]
  );

  useEffect(() => {
    window.addEventListener('mousemove', resize);
    window.addEventListener('mouseup', stopResizing);
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [resize, stopResizing]);

  // --- Recursive Helpers ---
  const updateRecursive = (
    items: Document[],
    targetId: string,
    updateFn: (item: Document) => Document
  ): Document[] => {
    return items.map((item) => {
      if (item.id === targetId) return updateFn(item);
      if (item.items) {
        const childItems = item.items; // Explicit assignment for type narrowing
        return {
          ...item,
          items: updateRecursive(childItems, targetId, updateFn),
        };
      }
      return item;
    });
  };

  const findActivePage = (items: Document[]): Document | null => {
    for (const item of items) {
      if (item.type === 'page' && item.id === activePageId) return item;
      if (item.items) {
        const childItems = item.items; // Explicit assignment for type narrowing
        const found = findActivePage(childItems);
        if (found) return found;
      }
    }
    return null;
  };

  // Find all pages (for auto-selecting next page after delete)
  const getAllPages = (items: Document[]): Document[] => {
    const pages: Document[] = [];
    for (const item of items) {
      if (item.type === 'page') {
        pages.push(item);
      } else if (item.items) {
        const childItems = item.items; // Explicit assignment for type narrowing
        pages.push(...getAllPages(childItems));
      }
    }
    return pages;
  };

  const activeData = (() => {
    for (const space of spaces) {
      if (space.items) {
        const page = findActivePage(space.items);
        if (page) return { page, parentName: space.name };
      }
    }
    return null;
  })();

  // --- Logic Handlers ---
  const handleModalSubmit = async (name: string) => {
    if (!name.trim()) return;

    try {
      if (modalConfig.mode === 'space') {
        await createDocument({
          id: `s-${Date.now()}`,
          name,
          parentId: null,
          type: 'section',
        });
      } else if (modalConfig.mode === 'create') {
        await createDocument({
          id: `f-${Date.now()}`,
          name,
          parentId: modalConfig.folderId || modalConfig.spaceId,
          type: 'folder',
        });
      } else if (modalConfig.mode === 'rename' && modalConfig.folderId) {
        await updateDocument(modalConfig.folderId, { name });
      }
      setModalConfig({ ...modalConfig, isOpen: false });
    } catch (error) {
      console.error('Failed to save:', error);
    }
  };

  const addPage = async (spaceId: string, folderId?: string) => {
    const newPageId = `p-${Date.now()}`;
    try {
      await createDocument({
        id: newPageId,
        name: '',
        parentId: folderId || spaceId,
        type: 'page',
        title: '',
        content: '',
        last_saved: '',
      });
      setActivePageId(newPageId);
      setShowCredentials(false);
    } catch (error) {
      console.error('Failed to create page:', error);
    }
  };

  const deleteFolder = (folderId: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete folder?',
      message:
        'This folder and all its contents will be permanently deleted. This action cannot be undone.',
      onConfirm: async () => {
        try {
          await deleteDocument(folderId);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        } catch (error) {
          console.error('Failed to delete folder:', error);
        }
      },
    });
  };

  const updatePageData = async (id: string, updates: Partial<Document>) => {
    try {
      await updateDocument(id, updates);
    } catch (error) {
      console.error('Failed to update page:', error);
    }
  };

  const deletePage = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete page?',
      message:
        'This page will be permanently deleted. This action cannot be undone.',
      onConfirm: async () => {
        try {
          // Find all pages before deletion
          const allPages = spaces.flatMap((s) =>
            s.items ? getAllPages(s.items) : []
          );
          const currentIndex = allPages.findIndex((p) => p.id === id);

          // Delete the page
          await deleteDocument(id);

          // Auto-select next or previous page
          if (allPages.length > 1) {
            const nextPage =
              allPages[currentIndex + 1] || allPages[currentIndex - 1];
            if (nextPage && nextPage.id !== id) {
              setActivePageId(nextPage.id);
            } else {
              setActivePageId('');
            }
          } else {
            setActivePageId('');
          }

          setConfirmDialog({ ...confirmDialog, isOpen: false });
        } catch (error) {
          console.error('Failed to delete page:', error);
        }
      },
    });
  };

  const deleteSpace = (id: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete space?',
      message:
        'This space and all its pages and folders will be permanently deleted. This action cannot be undone.',
      onConfirm: async () => {
        try {
          // Clear active page if it was in the deleted space
          const deletedSpace = spaces.find((s) => s.id === id);
          if (deletedSpace && deletedSpace.items) {
            const activePage = findActivePage(deletedSpace.items);
            if (activePage) {
              setActivePageId('');
            }
          }

          await deleteDocument(id);
          setConfirmDialog({ ...confirmDialog, isOpen: false });
        } catch (error) {
          console.error('Failed to delete space:', error);
        }
      },
    });
  };

  // Show loading state
  if (spacesLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white dark:bg-[#161a1d]">
        <div className="text-[#626f86] dark:text-[#738496]">Loading...</div>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-screen flex flex-col bg-white dark:bg-[#161a1d] overflow-hidden ${
        isResizing ? 'cursor-col-resize select-none' : ''
      }`}
    >
      <NavBar darkMode={darkMode} setDarkMode={setDarkMode} />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          width={sidebarWidth}
          spaces={spaces}
          activePageId={activePageId}
          onSelectPage={(id) => {
            setActivePageId(id);
            setShowCredentials(false);
          }}
          onOpenFolderModal={(mode, sId, fId, val) =>
            setModalConfig({
              isOpen: true,
              mode,
              spaceId: sId,
              folderId: fId,
              initialValue: val || '',
            })
          }
          onAddPage={addPage}
          onDeleteFolder={deleteFolder}
          onAddSpace={() =>
            setModalConfig({ isOpen: true, mode: 'space', initialValue: '' })
          }
          onDeleteSpace={deleteSpace}
          onShowCredentials={() => setShowCredentials(true)}
        />
        <div
          onMouseDown={startResizing}
          className={`absolute top-0 bottom-0 z-50 w-1 cursor-col-resize transition-colors hover:bg-[#0c66e4] dark:hover:bg-[#579dff] ${
            isResizing ? 'bg-[#0c66e4] dark:bg-[#579dff]' : 'bg-transparent'
          }`}
          style={{ left: sidebarWidth - 1 }}
        />
        <main className="flex-1 overflow-hidden">
          {showCredentials ? (
            <CredentialManager />
          ) : activeData ? (
            <Editor
              key={activeData.page.id}
              page={activeData.page as Document & { type: 'page' }}
              folderName={activeData.parentName}
              onSave={(c) =>
                updatePageData(activePageId, {
                  content: c,
                  last_saved: new Date().toISOString(),
                })
              }
              onRename={(id, t) => updatePageData(id, { title: t })}
              onDelete={deletePage}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#626f86] dark:text-[#738496]">
              <FileText size={64} className="opacity-20 mb-4" />
              <p className="text-lg font-medium">No page selected</p>
              <p className="text-sm mt-1">
                Select a page from the sidebar or create a new one
              </p>
            </div>
          )}
        </main>
      </div>
      <FolderModal
        isOpen={modalConfig.isOpen}
        mode={modalConfig.mode}
        initialValue={modalConfig.initialValue}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onSubmit={handleModalSubmit}
      />
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />
    </div>
  );
}

export default App;
