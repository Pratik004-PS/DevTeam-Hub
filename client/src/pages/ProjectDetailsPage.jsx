import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Calendar, Users, Pencil, Trash2, CheckSquare } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import TaskFormModal from '../components/tasks/TaskFormModal';
import { formatDate, getErrorMessage, getInitials, isOverdue } from '../utils/format';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDetails = async () => {
    try {
      const [detailRes, projsRes, teamRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get('/projects'),
        api.get('/team'),
      ]);
      setProject(detailRes.data.data.project);
      setTasks(detailRes.data.data.tasks);
      setProjectsList(projsRes.data.data);
      setTeam(teamRes.data.data);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load project details'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleSaveTask = async (form) => {
    setSaving(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, form);
        showToast('Task updated');
      } else {
        await api.post('/tasks', form);
        showToast('Task created');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      fetchDetails();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to save task'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await api.put(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status } : t)));
      showToast(`Status updated to ${status}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error');
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      showToast('Task deleted');
      setDeleteTarget(null);
      fetchDetails();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete task'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading project..." />;
  if (!project) return <p className="text-sm text-slate-500">Project not found.</p>;

  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {project.name}
                </h1>
                <Badge variant={project.status}>{project.status}</Badge>
              </div>
              <p className="text-sm text-slate-600 max-w-2xl">
                {project.description || 'No description provided.'}
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {formatDate(project.startDate)} → {formatDate(project.deadline)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-slate-400" />
                  Owner: <strong className="text-slate-700">{project.owner?.name}</strong>
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-500 font-medium">
                  Overall Completion ({completedCount}/{tasks.length} tasks)
                </span>
                <span className="font-semibold text-slate-800">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 mr-1">Team:</span>
              <div className="flex -space-x-2">
                {(project.members || []).map((m) => (
                  <div
                    key={m._id}
                    title={`${m.name} (${m.role})`}
                    className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 border-2 border-white text-xs font-semibold flex items-center justify-center"
                  >
                    {getInitials(m.name)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks table */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this project"
          description="Add your first task to start tracking deliverables on this project."
          action={
            <button
              onClick={() => setTaskModalOpen(true)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700"
            >
              Create Task
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Task</th>
                <th className="py-3.5 px-4">Assignee</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {tasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <tr key={task._id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-slate-900">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-slate-500 truncate max-w-xs">{task.description}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {task.assignedTo ? task.assignedTo.name : <span className="text-slate-400">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={task.priority}>{task.priority}</Badge>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="In Review">In Review</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className={`py-3.5 px-4 text-xs ${overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                      {formatDate(task.dueDate)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingTask(task);
                            setTaskModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(task)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        projects={projectsList}
        teamMembers={team}
        defaultProjectId={id}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
        loading={deleting}
        title="Delete Task"
        message={`Delete task "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
