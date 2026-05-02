import { useEffect, useState } from 'react';
import { X, Send } from 'lucide-react';
import { tasksAPI } from '../../api';
import toast from 'react-hot-toast';

export default function TaskComments({ taskId, onClose }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    try {
      const { data } = await tasksAPI.getComments(taskId);
      setComments(data);
    } catch {
      toast.error('Failed to load comments');
    }
  };

  const handleAdd = async () => {
    if (!text.trim()) return;

    try {
      const { data } = await tasksAPI.addComment(taskId, text);
      setComments([...comments, data]);
      setText('');
    } catch {
      toast.error('Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await tasksAPI.deleteComment(id);
      setComments(comments.filter(c => c.id !== id));
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-xl p-4">
        <div className="flex justify-between mb-3">
          <h2 className="font-bold">Comments</h2>
          <X onClick={onClose} className="cursor-pointer" />
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto mb-3">
          {comments.map(c => (
            <div key={c.id} className="bg-gray-100 p-2 rounded">
              <p className="text-xs font-semibold">{c.user_name}</p>
              <p className="text-sm">{c.comment}</p>
              <button
                onClick={() => handleDelete(c.id)}
                className="text-xs text-red-500"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            className="input-field flex-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add comment..."
          />
          <button onClick={handleAdd} className="btn-primary">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}