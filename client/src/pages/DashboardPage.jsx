import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  ListTodo,
  Activity as ActivityIcon,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../api/axios';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import { formatDate, getErrorMessage, isOverdue } from '../utils/format';

const PIE_COLORS = ['#64748b', '#3b82f6', '#8b5cf6', '#10b981'];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <Spinner label="Loading dashboard analytics..." />;

  if (error) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm">
        {error}
      </div>
    );
  }

  const { kpis, statusChart, projectProgressChart, recentTasks, recentActivities } = data;

  const cards = [
    {
      label: 'Total Projects',
      value: kpis.totalProjects,
      icon: FolderKanban,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Tasks',
      value: kpis.totalTasks,
      icon: ListTodo,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed Tasks',
      value: kpis.completedTasks,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Tasks',
      value: kpis.pendingTasks,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Overdue Tasks',
      value: kpis.overdueTasks,
      icon: AlertCircle,
      color: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time overview of your engineering projects, tasks, and team velocity.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link
            to="/projects"
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            View Projects
          </Link>
          <Link
            to="/kanban"
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
          >
            Open Kanban
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{card.value}</p>
              </div>
              <div className={`p-2.5 rounded-xl ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Task Status Distribution
          </h2>
          {kpis.totalTasks === 0 ? (
            <p className="text-sm text-slate-400 py-16 text-center">
              Create tasks to see status analytics.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChart}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {statusChart.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Project Progress (Tasks Completed vs Remaining)
          </h2>
          {projectProgressChart.length === 0 ? (
            <p className="text-sm text-slate-400 py-16 text-center">
              Create a project to track progress.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectProgressChart} margin={{ top: 5, right: 16, left: -16, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" name="Completed" stackId="a" fill="#4f46e5" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="remaining" name="Remaining" stackId="a" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Tasks & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
            <Link
              to="/tasks"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentTasks.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">No tasks yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTasks.map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <div
                    key={task._id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {task.project?.name || 'No project'} · Due{' '}
                        <span className={overdue ? 'text-rose-600 font-semibold' : ''}>
                          {formatDate(task.dueDate)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={task.priority}>{task.priority}</Badge>
                      <Badge variant={task.status}>{task.status}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <ActivityIcon className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
          </div>
          {recentActivities.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">No recent activity.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {recentActivities.map((act) => (
                <div key={act._id} className="px-6 py-3.5">
                  <p className="text-sm text-slate-700 leading-snug">{act.description}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{formatDate(act.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
