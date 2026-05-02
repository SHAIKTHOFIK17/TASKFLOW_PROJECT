import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import {
  Calendar,
  MoreHorizontal,
  Trash2,
  Edit2,
  MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import TaskComments from './TaskComments';
import { useAuth } from '../../context/AuthContext';

const PRIORITY_CONFIG = {
  low: { color: 'text-emerald-600 bg-emerald-50', dot: 'bg-emerald-400', label: 'Low' },
  medium: { color: 'text-amber-600 bg-amber-50', dot: 'bg-amber-400', label: 'Medium' },
  high: { color: 'text-orange-600 bg-orange-50', dot: 'bg-orange-400', label: 'High' },
  urgent: { color: 'text-red-600 bg-red-50', dot: 'bg-red-400', label: 'Urgent' },
};

export default function TaskCard({ task, index, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  const isOverdue =
    task.due_date &&
    new Date(task.due_date) < new Date() &&
    task.status !== 'done';

  return (
    <>
      <Draggable draggableId={String(task.id)} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`
              bg-white rounded-xl border border-gray-100 p-3.5 mb-2 group
              transition-all duration-200 cursor-pointer relative
              ${snapshot.isDragging
                ? 'shadow-xl rotate-[1.5deg] scale-[1.02] border-brand-200'
                : 'shadow-card hover:shadow-card-hover hover:-translate-y-0.5'}
            `}
          >
            {/* Priority stripe */}
            <div className={`absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full ${priority.dot}`} />

            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-2 pl-2">
              <p className="text-sm font-medium text-gray-800 leading-snug flex-1 line-clamp-2">
                {task.title}
              </p>

              <div className="flex items-center gap-1">
                {/* 💬 Comment toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowComments(true);
                  }}
                  className="w-6 h-6 flex items-center justify-center rounded-md text-gray-300 
                  hover:text-gray-600 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                </button>

                {/* Admin menu */}
                {isAdmin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(!menuOpen);
                    }}
                    className="w-6 h-6 flex items-center justify-center rounded-md text-gray-300 
                    hover:text-gray-600 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Description */}
            {task.description && (
              <p className="text-xs text-gray-400 line-clamp-1 mb-2 pl-2">
                {task.description}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between gap-2 pl-2">
              <span className={`badge ${priority.color} text-[10px] gap-1`}>
                <span className={`w-1 h-1 rounded-full ${priority.dot}`} />
                {priority.label}
              </span>

              <div className="flex items-center gap-2">
                {task.due_date && (
                  <span className={`flex items-center gap-1 text-[11px] font-medium ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                    <Calendar className="w-3 h-3" />
                    {format(new Date(task.due_date), 'MMM d')}
                  </span>
                )}

                {/* 👤 Assignee avatar */}
                {task.assignee_name && (
                  <div
                    className="w-6 h-6 bg-brand-100 rounded-full flex items-center justify-center"
                    title={task.assignee_name}
                  >
                    <span className="text-[10px] font-bold text-brand-700">
                      {task.assignee_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Dropdown */}
            {menuOpen && (
              <div className="absolute top-8 right-2 z-50 bg-white rounded-xl shadow-modal border border-gray-100 py-1.5 w-36">
                <button
                  onClick={() => { setMenuOpen(false); onEdit(task); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>

                <button
                  onClick={() => { setMenuOpen(false); onDelete(task.id); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </Draggable>

      {/* 💬 COMMENTS MODAL */}
      {showComments && (
        <TaskComments
          taskId={task.id}
          onClose={() => setShowComments(false)}
        />
      )}
    </>
  );
}