import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { projectsAPI } from '../../api';
import toast from 'react-hot-toast';
import { Menu } from 'lucide-react';

export default function AppLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    try {
      const { data } = await projectsAPI.getAll();
      setProjects(data);
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoadingProjects(false);
    }
  };

  const handleProjectCreated = (project) => {
    setProjects(prev => [project, ...prev]);
  };

  const handleProjectDeleted = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  if (!user) return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        projects={projects}
        onProjectCreated={handleProjectCreated}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <div className={`flex-1 flex flex-col min-h-0 transition-all duration-300 ${collapsed ? 'ml-[68px]' : 'ml-64'}`}>
        <Topbar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        <main className="flex-1 overflow-auto">
          <Outlet context={{ projects, onProjectDeleted: handleProjectDeleted, onProjectsRefresh: fetchProjects }} />
        </main>
      </div>
    </div>
  );
}
