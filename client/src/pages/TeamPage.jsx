import { useEffect, useState } from 'react';
import { Mail, Users, CheckCircle2, ListTodo } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { formatDate, getErrorMessage, getInitials } from '../utils/format';

export default function TeamPage() {
  const { showToast } = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await api.get('/team');
        setMembers(res.data.data);
      } catch (err) {
        showToast(getErrorMessage(err, 'Failed to load team directory'), 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team Directory</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Registered engineers, designers, and project leads available for task assignment.
        </p>
      </div>

      {loading ? (
        <Spinner label="Loading team members..." />
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No team members yet"
          description="Registered users will appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {members.map((member) => (
            <div
              key={member._id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 font-bold text-base flex items-center justify-center shrink-0">
                  {getInitials(member.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 truncate">
                      {member.name}
                    </h2>
                    <Badge>{member.role}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{member.title || 'Team Member'}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 mt-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {member.email}
                  </p>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                  <strong className="text-slate-800">{member.assignedTasks}</strong> assigned
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <strong className="text-slate-800">{member.completedTasks}</strong> completed
                </span>
                <span>Joined {formatDate(member.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
