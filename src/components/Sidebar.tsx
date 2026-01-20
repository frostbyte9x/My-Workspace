import React, { useState } from 'react';
import {
  ChevronDown,
  Plus,
  Folder as FolderIcon,
  FileText,
  Globe,
  Trash2,
  Pencil,
  Key,
} from 'lucide-react';

// API Document type from the backend
interface Document {
  id: string;
  name: string;
  parent_id?: string | null;
  type: 'section' | 'folder' | 'page';
  title?: string;
  content?: string;
  last_saved?: string;
  created_at?: string;
  items?: Document[];
}

interface SidebarProps {
  width: number;
  spaces: Document[];
  activePageId: string;
  onSelectPage: (id: string) => void;
  onOpenFolderModal: (
    mode: 'create' | 'rename' | 'space',
    spaceId?: string,
    folderId?: string,
    val?: string
  ) => void;
  onAddPage: (spaceId: string, folderId?: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onAddSpace: () => void;
  onDeleteSpace: (id: string) => void;
  onShowCredentials?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ width, ...props }) => {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const toggle = (id: string) => {
    const next = new Set(collapsed);
    next.has(id) ? next.delete(id) : next.add(id);
    setCollapsed(next);
  };

  // Sort function: Pages first, then Folders
  const sortItems = (items: Document[]) => {
    const pages = items.filter((item) => item.type === 'page');
    const folders = items.filter((item) => item.type === 'folder');
    return [...pages, ...folders];
  };

  const renderItems = (items: Document[], spaceId: string, depth = 0) => {
    // Sort items: pages first, folders second
    const sortedItems = sortItems(items);

    return sortedItems.map((item) => {
      const isFolder = item.type === 'folder';

      if (isFolder) {
        const isHovered = hoveredItem === item.id;
        const isCollapsed = collapsed.has(item.id);

        return (
          <div key={item.id} className="w-full">
            <div
              className="group relative flex items-center justify-between h-7 px-1.5 hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] cursor-pointer transition-colors"
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <div
                className="flex items-center gap-1.5 flex-1 overflow-hidden min-w-0"
                onClick={() => toggle(item.id)}
              >
                <ChevronDown
                  size={16}
                  className={`text-[#44546f] dark:text-[#8c9bab] transition-transform shrink-0 ${
                    isCollapsed ? '-rotate-90' : ''
                  }`}
                  style={{ transition: 'transform 0.2s ease' }}
                />
                <FolderIcon
                  size={16}
                  className="text-[#626f86] dark:text-[#8c9bab] shrink-0"
                />
                <span className="text-[13px] text-[#172b4d] dark:text-[#b6c2cf] truncate font-normal leading-tight">
                  {item.name}
                </span>
              </div>

              {isHovered && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onOpenFolderModal(
                        'rename',
                        spaceId,
                        item.id,
                        item.name
                      );
                    }}
                    title="Rename folder"
                    className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] rounded"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onOpenFolderModal('create', spaceId, item.id);
                    }}
                    title="Create subfolder"
                    className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] rounded"
                  >
                    <FolderIcon size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onAddPage(spaceId, item.id);
                    }}
                    title="Create page"
                    className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] rounded"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onDeleteFolder(item.id);
                    }}
                    title="Delete folder"
                    className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] hover:text-[#ae2a19] rounded"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>

            {!isCollapsed && item.items && (
              <div className="ml-4 space-y-0.5 mt-0.5">
                {renderItems(item.items, spaceId, depth + 1)}
              </div>
            )}
          </div>
        );
      }

      return (
        <button
          key={item.id}
          onClick={() => props.onSelectPage(item.id)}
          className={`w-full flex items-center gap-1.5 h-7 px-1.5 text-[13px] rounded-[3px] transition-colors group ${
            props.activePageId === item.id
              ? 'bg-[#e9f2ff] dark:bg-[#1c2b41] text-[#0c66e4] dark:text-[#579dff]'
              : 'text-[#172b4d] dark:text-[#b6c2cf] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914]'
          }`}
        >
          <div className="w-4 shrink-0" />
          <FileText
            size={16}
            className={`shrink-0 ${
              props.activePageId === item.id
                ? 'text-[#0c66e4] dark:text-[#579dff]'
                : 'text-[#626f86] dark:text-[#8c9bab]'
            }`}
          />
          <span className="truncate font-normal leading-tight">
            {item.title || 'Untitled'}
          </span>
        </button>
      );
    });
  };

  return (
    <aside
      style={{ width }}
      className="h-full border-r border-[#091e4224] dark:border-[#a1bdd914] bg-white dark:bg-[#161a1d] flex flex-col shrink-0 select-none overflow-hidden"
    >
      <div className="h-11 px-3 flex items-center justify-between shrink-0 border-b border-[#091e4224] dark:border-[#a1bdd914]">
        <h2 className="text-[11px] font-semibold text-[#626f86] dark:text-[#8c9bab] uppercase tracking-wide">
          Spaces
        </h2>
        <button
          onClick={props.onAddSpace}
          className="p-1 hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded text-[#0c66e4] dark:text-[#579dff]"
          title="Create space"
        >
          <Plus size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {props.spaces.map((space) => {
          const isCollapsed = collapsed.has(space.id);
          const isHovered = hoveredItem === space.id;

          return (
            <div key={space.id}>
              <div
                className="flex items-center justify-between px-1.5 h-8 group hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] cursor-pointer transition-colors"
                onMouseEnter={() => setHoveredItem(space.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div
                  className="flex items-center gap-1.5 flex-1 overflow-hidden min-w-0"
                  onClick={() => toggle(space.id)}
                >
                  <ChevronDown
                    size={16}
                    className={`text-[#44546f] dark:text-[#8c9bab] transition-transform shrink-0 ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                    style={{ transition: 'transform 0.2s ease' }}
                  />
                  <Globe
                    size={16}
                    className="text-[#0c66e4] dark:text-[#579dff] shrink-0"
                  />
                  <span className="text-[14px] font-semibold text-[#172b4d] dark:text-[#c7d1db] truncate">
                    {space.name}
                  </span>
                </div>

                {isHovered && (
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onOpenFolderModal('create', space.id);
                      }}
                      className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] rounded"
                      title="Create folder"
                    >
                      <FolderIcon size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onAddPage(space.id);
                      }}
                      className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] rounded"
                      title="Create page"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onDeleteSpace(space.id);
                      }}
                      className="p-1 text-[#44546f] dark:text-[#8c9bab] hover:bg-[#091e4224] dark:hover:bg-[#a1bdd933] hover:text-[#ae2a19] rounded"
                      title="Delete space"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              {!isCollapsed && space.items && (
                <div className="mt-0.5 space-y-0.5 ml-4">
                  {renderItems(space.items, space.id)}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Credentials Button */}
      <div className="shrink-0 border-t border-[#091e4224] dark:border-[#a1bdd914] p-2">
        <button
          onClick={props.onShowCredentials}
          className="w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#172b4d] dark:text-[#b6c2cf] hover:bg-[#091e420f] dark:hover:bg-[#a1bdd914] rounded-[3px] transition-colors"
        >
          <Key size={16} className="text-[#626f86] dark:text-[#8c9bab]" />
          <span>Credentials</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
