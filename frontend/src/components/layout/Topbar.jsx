import { useState } from 'react';
import { Menu, Bell, Search, Plus, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

export default function Topbar({ collapsed, onToggle }) {
  const { user } = useAuth();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  const getTitle = () => {
    if (location.pathname === '/') return 'Home';
    if (location.pathname === '/my-tasks') return 'My Tasks';
    if (location.pathname.includes('/projects/')) return 'Project Board';
    return 'TaskFlow';
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <header className="h-[60px] bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggle}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="text-gray-900 font-semibold">{getTitle()}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Search bar */}
        <div className={`flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 transition-all duration-200 ${searchOpen ? 'w-64' : 'w-40'}`}>
          <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm outline-none text-gray-600 placeholder-gray-400 w-full"
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
          />
        </div>

        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>

        <div className="w-8 h-8 bg-brand-600 rounded-full flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:bg-brand-700 transition-colors">
          {initials}
        </div>
      </div>
    </header>
  );
}
