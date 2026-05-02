import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  profile: () => api.get("/auth/profile"),
};

export const projectsAPI = {
  getAll: () => api.get("/projects"),
  getOne: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post("/projects", data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
};

export const tasksAPI = {
  getByProject: (projectId) => api.get(`/tasks/project/${projectId}`),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  updateStatus: (id, status) => api.patch(`/tasks/${id}/status`, { status }),
  delete: (id) => api.delete(`/tasks/${id}`),
  getComments: (taskId) => api.get(`/tasks/${taskId}/comments`),
  addComment: (taskId, comment) =>
    api.post(`/tasks/${taskId}/comments`, { comment }),
  deleteComment: (commentId) => api.delete(`/tasks/comments/${commentId}`),
};

export const usersAPI = {
  getMembers: (projectId) => api.get(`/users/project/${projectId}/members`),
  search: (q) => api.get(`/users/search?q=${q}`),
  updateProfile: (data) => api.put("/users/profile", data),
};

export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getAllUsers: () => api.get("/admin/users"),
  getUser: (id) => api.get(`/admin/users/${id}`),
  createUser: (data) => api.post("/admin/users", data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  getAllProjects: () => api.get("/admin/projects"),
  createProject: (data) => api.post("/admin/projects", data),
  updateProject: (id, data) => api.put(`/admin/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/admin/projects/${id}`),
  getProjectMembers: (projectId) =>
    api.get(`/admin/projects/${projectId}/members`),
  assignProject: (projectId, userId, role) =>
    api.post(`/admin/projects/${projectId}/assign`, { userId, role }),
  bulkAssign: (projectId, assignments) =>
    api.post(`/admin/projects/${projectId}/bulk-assign`, { assignments }),
  removeFromProject: (projectId, userId) =>
    api.delete(`/admin/projects/${projectId}/members/${userId}`),
};

export const commentsAPI = {
  getByTask: (taskId) => api.get(`/tasks/${taskId}/comments`),
  create: (data) => api.post(`/tasks/${data.task_id}/comments`, data),
  delete: (taskId, id) => api.delete(`/tasks/${taskId}/comments/${id}`),
};

// ✅ Tasks by user
export const extendedTasksAPI = {
  getByUser: (userId) => api.get(`/tasks/user/${userId}`),
};

export default api;
