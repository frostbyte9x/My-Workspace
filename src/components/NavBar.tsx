import React, { useState } from 'react';
import { Search, Sun, Moon, Layout } from 'lucide-react';
import { useSettings } from '../hooks/useApi';
import SettingsModal from './SettingsModal';

interface NavBarProps {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
}

const NavBar: React.FC<NavBarProps> = ({ darkMode, setDarkMode }) => {
  // 1. Initialize the settings hook for data and updates
  const { settings, updateSettings } = useSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 2. Derive the user initial safely
  const userInitial = settings?.username?.trim().charAt(0).toUpperCase() || 'U';

  // 3. Handler for theme toggle (Updates UI + Database)
  const handleThemeToggle = async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);

    try {
      // FIX: We must include the existing username in the update body.
      // Since the hook uses PUT, omitting the name tells the server to wipe it.
      await updateSettings({
        username: settings?.username,
        theme: newMode ? 'dark' : 'light',
      });
    } catch (err) {
      console.error('Failed to save theme preference:', err);
      // Revert the UI switch if the API call fails
      setDarkMode(!newMode);
    }
  };

  return (
    <>
      <nav className="flex items-center justify-between px-6 h-14 bg-white dark:bg-[#161a1d] border-b border-[#dfe1e6] dark:border-[#38414a] shrink-0">
        {/* Left Side: Logo and Title */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded shadow-sm cursor-pointer transition-colors">
              <Layout size={18} className="text-white" />
            </div>
            <span className="font-bold text-[#172b4d] dark:text-[#c7d1db] text-lg tracking-tight hidden lg:block">
              My Workspace
            </span>
          </div>
        </div>

        {/* Right Side: Search, Theme, and Profile */}
        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative hidden sm:block">
            <input
              type="text"
              placeholder="Search"
              className="w-64 pl-9 pr-3 py-1.5 bg-[#f7f8f9] dark:bg-[#22272b] border border-[#dfe1e6] dark:border-[#38414a] rounded text-[13px] text-[#172b4d] dark:text-[#b6c2cf] placeholder-[#626f86] dark:placeholder-[#738496] focus:ring-2 focus:ring-[#0c66e4] dark:focus:ring-[#579dff] focus:border-transparent outline-none transition-all"
            />
            <div className="absolute left-3 top-2.5 text-[#626f86] dark:text-[#738496]">
              <Search size={14} />
            </div>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={handleThemeToggle}
            className="p-2 rounded hover:bg-[#091e420f] dark:hover:bg-[#a6c5e229] text-[#44546f] dark:text-[#9fadbc] cursor-pointer transition-all"
          >
            {darkMode ? (
              <Sun size={18} className="text-[#ffc400]" />
            ) : (
              <Moon size={18} />
            )}
          </button>

          {/* User Avatar - Triggers Settings Modal */}
          <div
            onClick={() => setIsSettingsOpen(true)}
            className="w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-sm cursor-pointer transition-colors text-[12px] font-semibold select-none"
            title="Account Settings"
          >
            {userInitial}
          </div>
        </div>
      </nav>

      {/* Settings Dialog */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
};

export default NavBar;
