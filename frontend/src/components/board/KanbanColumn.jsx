import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

const COLUMN_CONFIG = {
  todo: {
    label: 'To Do',
    accent: 'bg-slate-400',
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    count: 'bg-slate-200 text-slate-600',
    addBtn: 'hover:bg-slate-100',
  },
  in_progress: {
    label: 'In Progress',
    accent: 'bg-blue-400',
    bg: 'bg-blue-50/40',
    border: 'border-blue-200',
    count: 'bg-blue-100 text-blue-700',
    addBtn: 'hover:bg-blue-50',
  },
  review: {
    label: 'In Review',
    accent: 'bg-amber-400',
    bg: 'bg-amber-50/40',
    border: 'border-amber-200',
    count: 'bg-amber-100 text-amber-700',
    addBtn: 'hover:bg-amber-50',
  },
  done: {
    label: 'Done',
    accent: 'bg-emerald-400',
    bg: 'bg-emerald-50/40',
    border: 'border-emerald-200',
    count: 'bg-emerald-100 text-emerald-700',
    addBtn: 'hover:bg-emerald-50',
  },
};

export default function KanbanColumn({ status, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const config = COLUMN_CONFIG[status] || COLUMN_CONFIG.todo;

  return (
    <div className={`flex flex-col rounded-2xl border ${config.border} ${config.bg} min-w-[280px] max-w-[300px] flex-shrink-0 overflow-hidden`}>
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-2.5 h-2.5 rounded-full ${config.accent}`} />
          <span className="text-sm font-semibold text-gray-700">{config.label}</span>
          <span className={`badge ${config.count} text-xs`}>{tasks.length}</span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className={`w-6 h-6 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 transition-colors ${config.addBtn}`}
          title={`Add to ${config.label}`}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              kanban-col flex-1 px-3 pb-3 min-h-[200px] overflow-y-auto transition-colors duration-200
              ${snapshot.isDraggingOver ? 'bg-brand-50/50' : ''}
            `}
          >
            {tasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                index={i}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {provided.placeholder}
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-10 h-10 rounded-xl bg-white border border-dashed border-gray-200 flex items-center justify-center mb-2">
                  <Plus className="w-4 h-4 text-gray-300" />
                </div>
                <p className="text-xs text-gray-400">No tasks yet</p>
              </div>
            )}
          </div>
        )}
      </Droppable>

      {/* Add task button at bottom */}
      <button
        onClick={() => onAddTask(status)}
        className={`flex items-center gap-2 px-4 py-3 border-t ${config.border} text-sm text-gray-400 hover:text-gray-600 transition-colors ${config.addBtn} w-full`}
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add task</span>
      </button>
    </div>
  );
}
