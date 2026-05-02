import { useOutletContext } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FolderOpen, Plus, CheckCircle, Clock, AlertCircle, TrendingUp, Zap } from 'lucide-react';

const COLORS = ['#7C3AED', '#0891B2', '#059669', '#DC2626', '#D97706', '#DB2777', '#4F46E5'];

export default function HomePage() {
  const { user } = useAuth();
  const { projects } = useOutletContext();

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Welcome header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 bg-brand-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
              {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-400">Here's what's happening with your projects today.</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Projects', value: projects.length, icon: FolderOpen, color: 'bg-brand-50 text-brand-600' },
          { label: 'Active', value: projects.length, icon: TrendingUp, color: 'bg-blue-50 text-blue-600' },
          { label: 'Team Members', value: 1, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'This Week', value: projects.reduce((a, p) => a + (p.task_count || 0), 0), icon: Zap, color: 'bg-amber-50 text-amber-600' },
        ].map((stat, i) => (
          <div key={i} className={`card p-4 animate-slide-up`} style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon className="w-4.5 h-4.5 w-[18px] h-[18px]" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-400 font-medium mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Projects grid */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
          Your Projects
        </h2>
        <span className="text-sm text-gray-400">{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
      </div>

      {projects.length === 0 ? (
        <div className="card p-12 text-center animate-fade-in">
          <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-8 h-8 text-brand-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">No projects yet</h3>
          <p className="text-gray-400 mb-4 text-sm">Create your first project to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project, i) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className={`card p-5 hover:shadow-card-hover transition-all duration-200 hover:-translate-y-1 group animate-slide-up`}
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: project.color || '#7C3AED' }}
                >
                  {project.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate group-hover:text-brand-700 transition-colors">
                    {project.name}
                  </h3>
                  {project.description && (
                    <p className="text-xs text-gray-400 truncate mt-0.5">{project.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  {project.task_count || 0} task{(project.task_count || 0) !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>

              {/* Color stripe */}
              <div
                className="mt-3 h-0.5 rounded-full opacity-40 group-hover:opacity-70 transition-opacity"
                style={{ backgroundColor: project.color || '#7C3AED' }}
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
