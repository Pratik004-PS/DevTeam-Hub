import { useEffect, useState } from 'react';
import { Plus, Calendar, Pencil, Trash2, GripVertical } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { formatDate, getErrorMessage, getInitials, isOverdue } from '../utils/format';

const COLUMNS = ['To Do', 'In Progress', 'In Review', 'Completed'];

const COL_ACCENT = {
  'To Do': 'border-t-slate-400',
  'In Progress': 'border-t-blue-500',
  'In Review': 'border-t-purple-500',
  Completed: 'border-t-emerald-500',
};

export default function KanbanPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const [projectFilter, setProjectFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = async () => {
    try {
      const [tasksRes, projRes, teamRes] = await Promise.all([
        api.get('/tasks', {
          params: { project: projectFilter, priority: priorityFilter },
        }),
        api.get('/projects'),
        api.get('/team'),
      ]);
      setTasks(tasksRes.data.data);
      setProjects(projRes.data.data);
      setTeam(teamRes.data.data);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load Kanban board'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [projectFilter, priorityFilter]);

  const moveTask = async (taskId, newStatus) => {
    const target = tasks.find((t) => t._id === taskId);
    if (!target || target.status === newStatus) return;

    // Optimistic update
    const prevTasks = [...tasks];
    setTasks((curr) =>
      curr.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      showToast(`Moved to ${newStatus}`);
    } catch (err) {
      setTasks(prevTasks);
      showToast(getErrorMessage(err, 'Failed to move task'), 'error');
    }
  };

  const handleDrop = (e, colStatus) => {
    e.preventDefault();
    if (draggedTaskId) {
      moveTask(draggedTaskId, colStatus);
      setDraggedTaskId(null);
    }
  };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, form);
        showToast('Task updated');
      } else {
        await api.post('/tasks', form);
        showToast('Task created');
      }
      setModalOpen(false);
      setEditingTask(null);
      fetchAll();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save task'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      showToast('Task deleted');
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete task'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Kanban Board</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Drag and drop cards or use the status selector to update progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <button
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading Kanban board..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {COLUMNS.map((column) => {
            const colTasks = tasks.filter((t) => t.status === column);
            return (
              <div
                key={column}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, column)}
                className={`bg-slate-100/80 rounded-2xl p-3.5 border border-slate-200/80 border-t-4 ${COL_ACCENT[column]} min-h-[420px]`}
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <h2 className="text-sm font-bold text-slate-800">{column}</h2>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white text-slate-600 border border-slate-200">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={() => setDraggedTaskId(task._id)}
                        onDragEnd={() => setDraggedTaskId(null)}
                        className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            <Badge variant={task.priority}>{task.priority}</Badge>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingTask(task);
                                setModalOpen(true);
                              }}
                              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(task)}
                              className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                            {task.title}
                          </h3>
                          {task.project?.name && (
                            <p className="text-[11px] font-medium text-indigo-600 mt-1">
                              {task.project.name}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] ${
                              overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'
                            }`}
                          >
                            <Calendar className="w-3 h-3" />
                            {formatDate(task.dueDate)}
                          </span>

                          {task.assignedTo ? (
                            <div
                              title={task.assignedTo.name}
                              className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center justify-center"
                            >
                              {getInitials(task.assignedTo.name)}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">Unassigned</span>
                          )}
                        </div>

                        <select
                          value={task.status}
                          onChange={(e) => moveTask(task._id, e.target.value)}
                          className="w-full text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c} value={c}>
                              Move to: {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}

                  {colTasks.length === 0 && (
                    <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-xl">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSave}
        initialData={editingTask}
        projects={projects}
        teamMembers={team}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
