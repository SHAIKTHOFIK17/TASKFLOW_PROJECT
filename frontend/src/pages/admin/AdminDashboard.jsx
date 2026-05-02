import { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { Users, FolderKanban, CheckSquare, TrendingUp, UserCheck, UserX, Clock, Loader2, Shield } from 'lucide-react';
import { format } from 'date-fns';

const STAT_COLORS = [
  { bg: 'bg-brand-50', icon: 'bg-brand-100 text-brand-600', text: 'text-brand-700' },
  { bg: 'bg-emerald-50', icon: 'bg-emerald-100 text-emerald-600', text: 'text-emerald-700' },
  { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600', text: 'text-blue-700' },
  { bg: 'bg-amber-50', icon: 'bg-amber-100 text-amber-600', text: 'text-amber-700' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-screen">
      <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
    </div>
  );

  const { userStats, projectStats, taskStats, recentUsers, recentProjects } = data || {};

  const statCards = [
    { label: 'Total Users', value: userStats?.total || 0, sub: `${userStats?.admins || 0} admin · ${userStats?.inactive || 0} inactive`, icon: Users, colorIdx: 0 },
    { label: 'Total Projects', value: projectStats?.total || 0, sub: 'Across all users', icon: FolderKanban, colorIdx: 1 },
    { label: 'Total Tasks', value: taskStats?.total || 0, sub: `${taskStats?.done || 0} completed`, icon: CheckSquare, colorIdx: 2 },
    { label: 'In Progress', value: taskStats?.in_progress || 0, sub: `${taskStats?.review || 0} in review`, icon: TrendingUp, colorIdx: 3 },
  ];

  const taskBar = [
    { label: 'To Do', value: taskStats?.todo || 0, color: 'bg-slate-400' },
    { label: 'In Progress', value: taskStats?.in_progress || 0, color: 'bg-blue-500' },
    { label: 'Review', value: taskStats?.review || 0, color: 'bg-amber-500' },
    { label: 'Done', value: taskStats?.done || 0, color: 'bg-emerald-500' },
  ];
  const totalTasks = taskStats?.total || 1;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-brand-600" />
          <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">Admin Panel</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Dashboard</h1>
        <p className="text-gray-400 mt-1">Overview of your TaskFlow workspace</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => {
          const c = STAT_COLORS[s.colorIdx];
          return (
            <div key={i} className={`rounded-2xl p-5 ${c.bg} border border-white animate-slide-up`} style={{ animationDelay: `${i * 60}ms` }}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${c.icon}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{s.value}</p>
              <p className={`text-sm font-semibold mt-0.5 ${c.text}`}>{s.label}</p>
              <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Task distribution */}
      <div className="card p-6 mb-6">
        <h2 className="text-base font-bold text-gray-900 mb-4">Task Distribution</h2>
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mb-3">
          {taskBar.map(b => (
            <div
              key={b.label}
              className={`${b.color} rounded-full transition-all duration-700`}
              style={{ width: `${Math.round((b.value / totalTasks) * 100)}%`, minWidth: b.value > 0 ? '4px' : '0' }}
            />
          ))}
        </div>
        <div className="flex gap-6">
          {taskBar.map(b => (
            <div key={b.label} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${b.color}`} />
              <span className="text-xs text-gray-500">{b.label}</span>
              <span className="text-xs font-semibold text-gray-700">{b.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Recent Users</h2>
            <a href="/admin/users" className="text-xs text-brand-600 font-semibold hover:underline">View all →</a>
          </div>
          <div className="space-y-3">
            {(recentUsers || []).map(u => (
              <div key={u.id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-xs font-bold flex-shrink-0">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{u.name}</p>
                  <p className="text-xs text-gray-400 truncate">{u.email}</p>
                </div>
                <span className={`badge text-[10px] ${u.role === 'admin' ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-500'}`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-900">Recent Projects</h2>
            <a href="/admin/projects" className="text-xs text-brand-600 font-semibold hover:underline">View all →</a>
          </div>
          <div className="space-y-3">
            {(recentProjects || []).map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: p.color || '#7C3AED' }}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">{p.owner_name}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {format(new Date(p.created_at), 'MMM d')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
