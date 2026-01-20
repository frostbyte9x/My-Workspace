# My Workspace

A modern, Notion-like workspace application built with React and TypeScript for organizing notes, documents, and pages in a hierarchical structure.

## Features

- **Hierarchical Organization**: Organize content with Spaces → Folders → Pages
- **Rich Text Editor**: Create and edit pages with a clean, distraction-free interface
- **Dark Mode**: Toggle between light and dark themes
- **Resizable Sidebar**: Adjust sidebar width to your preference
- **Credential Management**: Built-in credential storage (secure workspace settings)
- **Auto-save**: Automatic saving of document changes
- **Persistent Storage**: All data persists across sessions

## Project Structure

```
my-workspace/
├── src/
│   ├── components/
│   │   ├── NavBar.tsx          # Top navigation bar with theme toggle
│   │   ├── Sidebar.tsx         # Collapsible sidebar with document tree
│   │   ├── Editor.tsx          # Rich text editor for pages
│   │   ├── CredentialManager.tsx # Credentials management
│   │   ├── RenameDialog.tsx    # Modal for creating/renaming items
│   │   └── ConfirmDialog.tsx   # Confirmation dialog for deletions
│   ├── hooks/
│   │   └── useApi.ts           # API hooks for documents and settings
│   ├── assets/
│   │   └── react.svg           # Default icon
│   ├── App.tsx                 # Main application component
│   ├── main.tsx                # Application entry point
│   └── index.css               # Default styles
```

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone git@gitlab.com:frostbyte9x/my-workspace.git

# Navigate to project directory
cd my-workspace

# Install dependencies
npm install

# Navidate to server directory
cd server

# Install dependencies 
npm install 

# Back to project directory
cd ..

# Start development server
npm run dev:all
```

## Usage

### Creating Content

1. **Add a Space**: Click the "+" button in the sidebar to create a new workspace section
2. **Add a Folder**: Right-click on a space to create folders for organization
3. **Add a Page**: Click the page icon or right-click to add a new page
4. **Edit Content**: Click on any page to open it in the editor

### Managing Content

- **Rename**: Right-click on any item and select "Rename"
- **Delete**: Right-click and select "Delete" (with confirmation)
- **Navigate**: Click on pages in the sidebar to switch between them

### Customization

- **Theme**: Toggle dark/light mode using the moon/sun icon in the navbar
- **Sidebar Width**: Drag the sidebar edge to resize

## Technology Stack

- **React 22** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vite** - Build tool

## API Integration

The app uses custom React hooks for data management:

- `useDocuments()` - Manages spaces, folders, and pages
- `useSettings()` - Manages app settings (theme, preferences)

All data operations support:
- Create, Read, Update, Delete (CRUD)
- Hierarchical relationships
- Optimistic updates
- Error handling

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.


## Acknowledgments

- Inspired by Confluence's clean interface and organizational structure
- Built with modern React best practices