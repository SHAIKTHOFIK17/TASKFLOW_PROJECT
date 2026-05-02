import { useState, useEffect, useCallback } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import { tasksAPI, projectsAPI } from '../api';
import KanbanColumn from '../components/board/KanbanColumn';
import TaskModal from '../components/modals/TaskModal';
import toast from 'react-hot-toast';
import {
  Plus, LayoutGrid, List, Filter, Settings,
  Trash2, MoreHorizontal, Loader2
} from 'lucide-react';

const STATUSES = ['todo', 'in_progress', 'review', 'done'];

export default function ProjectBoard() {
  const { id } = useParams();
  const { onProjectDeleted } = useOutletContext();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskModal, setTaskModal] = useState(null); // null | { task?, status? }
  const [menuOpen, setMenuOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, taskRes] = await Promise.all([
        projectsAPI.getOne(id),
        tasksAPI.getByProject(id),
      ]);
      setProject(projRes.data);
      setTasks(taskRes.data);
    } catch {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    // Optimistic update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

    try {
      await tasksAPI.updateStatus(taskId, newStatus);
    } catch {
      toast.error('Failed to update task');
      fetchData(); // Revert
    }
  };

  const handleTaskSaved = (savedTask, isEdit) => {
    if (isEdit) {
      setTasks(prev => prev.map(t => t.id === savedTask.id ? savedTask : t));
    } else {
      setTasks(prev => [...prev, savedTask]);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleDeleteProject = async () => {
    if (!confirm(`Delete "${project.name}" and all its tasks?`)) return;
    try {
      await projectsAPI.delete(id);
      onProjectDeleted(parseInt(id));
      toast.success('Project deleted');
      window.location.href = '/';
    } catch {
      toast.error('Failed to delete project');
    }
  };

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        <p className="text-sm text-gray-400">Loading project...</p>
      </div>
    </div>
  );

  if (!project) return (
    <div className="flex items-center justify-center h-full">
      <p className="text-gray-400">Project not found</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Project header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Color dot */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
              style={{ backgroundColor: project.color || '#7C3AED' }}
            >
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
                {project.name}
              </h1>
              {project.description && (
                <p className="text-sm text-gray-400 mt-0.5">{project.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTaskModal({ status: 'todo' })}
              className="btn-primary text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="btn-ghost"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-modal border border-gray-100 py-1.5 w-40 z-20 animate-scale-in">
                  <button
                    onClick={() => { setMenuOpen(false); handleDeleteProject(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Project
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
            {doneTasks}/{totalTasks} done
          </span>
        </div>
      </div>

      {/* Kanban board */}
      <div className="flex-1 overflow-auto p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 h-full items-start">
            {STATUSES.map(status => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={getTasksByStatus(status)}
                onAddTask={(s) => setTaskModal({ status: s })}
                onEditTask={(t) => setTaskModal({ task: t })}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      {/* Task modal */}
      {taskModal && (
        <TaskModal
          task={taskModal.task}
          projectId={parseInt(id)}
          defaultStatus={taskModal.status}
          onClose={() => setTaskModal(null)}
          onSaved={handleTaskSaved}
        />
      )}
    </div>
  );
}
