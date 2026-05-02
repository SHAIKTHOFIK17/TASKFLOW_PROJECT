import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { tasksAPI } from '../api';
import { CheckSquare, Calendar, Flag, Loader2, Circle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const PRIORITY_STYLES = {
  low: 'text-emerald-600 bg-emerald-50',
  medium: 'text-amber-600 bg-amber-50',
  high: 'text-orange-600 bg-orange-50',
  urgent: 'text-red-600 bg-red-50',
};

const STATUS_LABELS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'In Review',
  done: 'Done',
};

export default function MyTasks() {
  const { projects } = useOutletContext();
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const results = await Promise.all(projects.map(p => tasksAPI.getByProject(p.id)));
        const flat = results.flatMap((r, i) => r.data.map(t => ({ ...t, project_name: projects[i].name, project_color: projects[i].color })));
        setAllTasks(flat);
      } catch {
        toast.error('Failed to load tasks');
      } finally {
        setLoading(false);
      }
    };
    if (projects.length > 0) fetchAll();
    else setLoading(false);
  }, [projects]);

  const filtered = allTasks.filter(t => {
    if (filter === 'all') return t.status !== 'done';
    if (filter === 'done') return t.status === 'done';
    return t.priority === filter;
  });

  const toggleDone = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    setAllTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    try {
      await tasksAPI.updateStatus(task.id, newStatus);
    } catch {
      setAllTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t));
      toast.error('Failed to update');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 text-brand-600 animate-spin" />
    </div>
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>My Tasks</h1>
        <p className="text-gray-400 text-sm">All tasks across your projects</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {[
          { key: 'all', label: 'Active' },
          { key: 'urgent', label: 'Urgent' },
          { key: 'high', label: 'High' },
          { key: 'done', label: 'Completed' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-all ${
              filter === f.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tasks list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="card p-10 text-center">
            <CheckSquare className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">No tasks to show</p>
          </div>
        ) : filtered.map((task, i) => (
          <div
            key={task.id}
            className={`card p-4 flex items-center gap-4 hover:shadow-card-hover transition-all animate-slide-up group`}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <button
              onClick={() => toggleDone(task)}
              className="flex-shrink-0 transition-transform hover:scale-110"
            >
              {task.status === 'done'
                ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                : <Circle className="w-5 h-5 text-gray-300 hover:text-brand-500 transition-colors" />
              }
            </button>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                {task.title}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: task.project_color || '#7C3AED' }} />
                  <span className="text-xs text-gray-400">{task.project_name}</span>
                </div>
                <span className="text-xs text-gray-300">·</span>
                <span className="text-xs text-gray-400">{STATUS_LABELS[task.status]}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <span className={`badge ${PRIORITY_STYLES[task.priority]} text-xs`}>
                {task.priority}
              </span>
              {task.due_date && (
                <span className={`flex items-center gap-1 text-xs font-medium ${
                  new Date(task.due_date) < new Date() && task.status !== 'done' ? 'text-red-500' : 'text-gray-400'
                }`}>
                  <Calendar className="w-3 h-3" />
                  {format(new Date(task.due_date), 'MMM d')}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length > 0 && (
        <p className="text-xs text-center text-gray-300 mt-4">{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
      )}
    </div>
  );
}
