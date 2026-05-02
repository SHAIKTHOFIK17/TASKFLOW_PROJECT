import { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../api';
import toast from 'react-hot-toast';
import {
  FolderKanban, Plus, Search, Edit2, Trash2, Users, X,
  Loader2, ChevronRight, UserPlus, UserMinus, Crown, Shield, Check
} from 'lucide-react';

const COLORS = ['#7C3AED', '#0891B2', '#059669', '#DC2626', '#D97706', '#DB2777', '#4F46E5', '#0284C7'];

// ── Project Create/Edit Modal ────────────────────────
function ProjectModal({ project, allUsers, onClose, onSaved }) {
  const isEdit = !!project;
  const [form, setForm] = useState({
    name: project?.name || '',
    description: project?.description || '',
    color: project?.color || '#7C3AED',
    owner_id: project?.owner_id || '',
  });
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Project name required');
    if (!form.owner_id) return toast.error('Select an owner');
    setLoading(true);
    try {
      let saved;
      if (isEdit) {
        const { data } = await adminAPI.updateProject(project.id, form);
        saved = data; toast.success('Project updated!');
      } else {
        const { data } = await adminAPI.createProject(form);
        saved = data; toast.success('Project created!');
      }
      onSaved(saved, isEdit);
      onClose();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-modal w-full max-w-md animate-scale-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>
            {isEdit ? 'Edit Project' : 'Create Project'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handle}>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Project Name *</label>
              <input type="text" className="input-field" placeholder="e.g. Website Redesign" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required autoFocus />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
              <textarea className="input-field resize-none h-16 text-sm" placeholder="What's this project about?"
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Assign Owner *</label>
              <select className="input-field text-sm" value={form.owner_id}
                onChange={e => setForm({ ...form, owner_id: e.target.value })} required>
                <option value="">Select user...</option>
                {allUsers.filter(u => u.role === 'user').map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Color</label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map(c => (
                  <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                    className={`w-7 h-7 rounded-full transition-transform hover:scale-110 ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Assignment Slide-over Panel ───────────────────────
function AssignPanel({ project, allUsers, onClose, onMembersChanged }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [assigning, setAssigning] = useState(null);

  useEffect(() => { loadMembers(); }, [project.id]);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getProjectMembers(project.id);
      setMembers(data);
    } catch { toast.error('Failed to load members'); }
    finally { setLoading(false); }
  };

  const memberIds = new Set(members.map(m => m.id));

  const nonMembers = allUsers.filter(u =>
    !memberIds.has(u.id) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) ||
     u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  const assign = async (userId, role = 'member') => {
    setAssigning(userId);
    try {
      const { data } = await adminAPI.assignProject(project.id, userId, role);
      setMembers(data);
      onMembersChanged(project.id, data.length);
      toast.success('User assigned!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setAssigning(null); }
  };

  const remove = async (userId) => {
    setAssigning(userId);
    try {
      const { data } = await adminAPI.removeFromProject(project.id, userId);
      setMembers(data);
      onMembersChanged(project.id, data.length);
      toast.success('Removed from project');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setAssigning(null); }
  };

  const changeRole = async (userId, newRole) => {
    setAssigning(userId);
    try {
      const { data } = await adminAPI.assignProject(project.id, userId, newRole);
      setMembers(data);
      toast.success('Role updated');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setAssigning(null); }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
              style={{ backgroundColor: project.color || '#7C3AED' }}>
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>{project.name}</h2>
              <p className="text-xs text-gray-400">Manage members & assignments</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" className="input-field pl-10 text-sm" placeholder="Search users..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-brand-600 animate-spin" /></div>
          ) : (
            <>
              {/* Current members */}
              {filteredMembers.length > 0 && (
                <div className="px-5 py-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Users className="w-3 h-3" /> Current Members ({members.length})
                  </p>
                  <div className="space-y-2">
                    {filteredMembers.map(m => (
                      <div key={m.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 group">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          m.project_role === 'owner' ? 'bg-brand-100 text-brand-700' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate flex items-center gap-1.5">
                            {m.name}
                            {m.project_role === 'owner' && <Crown className="w-3 h-3 text-amber-500" />}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{m.email}</p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {m.project_role !== 'owner' && (
                            <>
                              <select
                                value={m.project_role}
                                onChange={e => changeRole(m.id, e.target.value)}
                                className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-brand-400 bg-white"
                                onClick={e => e.stopPropagation()}
                              >
                                <option value="member">Member</option>
                                <option value="viewer">Viewer</option>
                              </select>
                              <button
                                onClick={() => remove(m.id)}
                                disabled={assigning === m.id}
                                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                                title="Remove"
                              >
                                {assigning === m.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <UserMinus className="w-3.5 h-3.5" />}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Available users to add */}
              {nonMembers.length > 0 && (
                <div className="px-5 py-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <UserPlus className="w-3 h-3" /> Add Users
                  </p>
                  <div className="space-y-2">
                    {nonMembers.map(u => (
                      <div key={u.id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-gray-200 hover:border-brand-300 hover:bg-brand-50/30 transition-all group">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-700 truncate">{u.name}</p>
                          <p className="text-xs text-gray-400 truncate">{u.email}</p>
                        </div>
                        <button
                          onClick={() => assign(u.id, 'member')}
                          disabled={assigning === u.id}
                          className="btn-primary text-xs py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {assigning === u.id
                            ? <Loader2 className="w-3 h-3 animate-spin" />
                            : <><Plus className="w-3 h-3" /> Add</>
                          }
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {filteredMembers.length === 0 && nonMembers.length === 0 && (
                <div className="text-center py-12 text-gray-400 text-sm">No users found</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────
export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [assignPanel, setAssignPanel] = useState(null);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [projRes, usersRes] = await Promise.all([
        adminAPI.getAllProjects(),
        adminAPI.getAllUsers(),
      ]);
      setProjects(projRes.data);
      setAllUsers(usersRes.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const handleSaved = (saved, isEdit) => {
    if (isEdit) setProjects(prev => prev.map(p => p.id === saved.id ? { ...p, ...saved } : p));
    else setProjects(prev => [{ ...saved, member_count: 1, task_count: 0 }, ...prev]);
  };

  const handleDelete = async (project) => {
    if (!confirm(`Delete "${project.name}" and ALL its tasks?`)) return;
    try {
      await adminAPI.deleteProject(project.id);
      setProjects(prev => prev.filter(p => p.id !== project.id));
      toast.success('Project deleted');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleMembersChanged = (projectId, newCount) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, member_count: newCount } : p));
  };

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.owner_name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Syne, sans-serif' }}>Projects & Assignments</h1>
          <p className="text-gray-400 mt-1">Create projects and assign users to them</p>
        </div>
        <button onClick={() => setModal({})} className="btn-primary">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Search */}
      <div className="card p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" className="input-field pl-10" placeholder="Search projects or owners..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 text-brand-600 animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p, i) => (
            <div key={p.id}
              className="card p-5 hover:shadow-card-hover transition-all duration-200 animate-slide-up group"
              style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                  style={{ backgroundColor: p.color || '#7C3AED' }}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">{p.name}</h3>
                  {p.description && <p className="text-xs text-gray-400 truncate mt-0.5">{p.description}</p>}
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-500" /> {p.owner_name}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gray-400" />
                  <strong className="text-gray-700">{p.member_count || 0}</strong> member{(p.member_count || 0) !== 1 ? 's' : ''}
                </span>
                <span className="flex items-center gap-1.5">
                  <FolderKanban className="w-3.5 h-3.5 text-gray-400" />
                  <strong className="text-gray-700">{p.task_count || 0}</strong> task{(p.task_count || 0) !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 border-t border-gray-100 pt-3">
                <button
                  onClick={() => setAssignPanel(p)}
                  className="btn-primary flex-1 justify-center text-xs py-2"
                >
                  <Users className="w-3.5 h-3.5" /> Manage Members
                </button>
                <button onClick={() => setModal({ project: p })}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(p)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:border-red-200 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-3 card p-16 text-center">
              <FolderKanban className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">No projects yet. Create one above.</p>
            </div>
          )}
        </div>
      )}

      {modal !== null && (
        <ProjectModal
          project={modal.project}
          allUsers={allUsers}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {assignPanel && (
        <AssignPanel
          project={assignPanel}
          allUsers={allUsers}
          onClose={() => setAssignPanel(null)}
          onMembersChanged={handleMembersChanged}
        />
      )}
    </div>
  );
}
