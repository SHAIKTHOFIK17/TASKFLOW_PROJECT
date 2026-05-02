import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Zap, LayoutGrid, Home, CheckSquare, ChevronDown, ChevronRight,
  Plus, LogOut, Settings, Bell, Search, FolderOpen, X, Shield
} from 'lucide-react';
import CreateProjectModal from '../modals/CreateProjectModal';

const PROJECT_COLORS = ['#7C3AED', '#0891B2', '#059669', '#DC2626', '#D97706', '#DB2777'];

export default function Sidebar({ projects, onProjectCreated, collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [showCreateProject, setShowCreateProject] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <>
      <aside className={`
        h-screen bg-white border-r border-gray-100 flex flex-col transition-all duration-300 ease-in-out
        ${collapsed ? 'w-[68px]' : 'w-64'}
        fixed left-0 top-0 z-30 shadow-sm
      `}>
        {/* Header */}
        <div className={`flex items-center gap-3 px-4 py-4 border-b border-gray-100 min-h-[60px] ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-white" fill="white" />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold text-gray-900 truncate" style={{ fontFamily: 'Syne, sans-serif' }}>
              TaskFlow
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-0.5 px-3">
          {/* Main nav */}
          <NavItem to="/" icon={Home} label="Home" collapsed={collapsed} exact />
          <NavItem to="/my-tasks" icon={CheckSquare} label="My Tasks" collapsed={collapsed} />

          {user?.role === 'admin' && (
            <>
              <div className="my-3 border-t border-gray-100" />
              <NavLink
                to="/admin"
                className={({ isActive }) => `
                  flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? 'Admin Panel' : undefined}
              >
                <Shield className="w-4 h-4 flex-shrink-0 text-brand-600" />
                {!collapsed && <span className="text-brand-700 font-semibold">Admin Panel</span>}
              </NavLink>
            </>
          )}

          <div className="my-3 border-t border-gray-100" />

          {/* Projects section */}
          {!collapsed && (
            <div className="flex items-center justify-between px-2 mb-2 group">
              <button
                onClick={() => setProjectsOpen(!projectsOpen)}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors"
              >
                {projectsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                Projects
              </button>
              <button
                onClick={() => setShowCreateProject(true)}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-gray-100 text-gray-400 hover:text-brand-600 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {(projectsOpen || collapsed) && projects.map((project) => (
            <NavLink
              key={project.id}
              to={`/projects/${project.id}`}
              className={({ isActive }) => `
                flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                ${isActive ? 'nav-active' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                ${collapsed ? 'justify-center' : ''}
              `}
              title={collapsed ? project.name : undefined}
            >
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: project.color || '#7C3AED' }}
              />
              {!collapsed && (
                <span className="truncate flex-1">{project.name}</span>
              )}
            </NavLink>
          ))}

          {!collapsed && projects.length === 0 && (
            <div className="px-3 py-2">
              <p className="text-xs text-gray-400">No projects yet</p>
            </div>
          )}

          {collapsed && (
            <button
              onClick={() => setShowCreateProject(true)}
              className="w-full flex items-center justify-center px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-brand-600 transition-colors"
              title="New Project"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-100 p-3">
          {!collapsed && (
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer mb-1 group">
              <div className="w-8 h-8 bg-brand-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed ? 'justify-center' : ''}`}
            title={collapsed ? 'Sign Out' : undefined}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {showCreateProject && (
        <CreateProjectModal
          onClose={() => setShowCreateProject(false)}
          onCreated={(p) => {
            onProjectCreated(p);
            setShowCreateProject(false);
            navigate(`/projects/${p.id}`);
          }}
        />
      )}
    </>
  );
}

function NavItem({ to, icon: Icon, label, collapsed, exact }) {
  return (
    <NavLink
      to={to}
      end={exact}
      className={({ isActive }) => `
        flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
        ${isActive ? 'nav-active' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
        ${collapsed ? 'justify-center' : ''}
      `}
      title={collapsed ? label : undefined}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );
}
