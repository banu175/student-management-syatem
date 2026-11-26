import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { StatsCard } from '../components/StatsCard';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Sparkles,
  FilePlus,
  ArrowRight,
  UserCheck,
  FileText,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success) {
          // Filter projects belonging to this student
          const studentProjects = (res.data.projects || []).filter(
            (p) =>
              (p.studentId && p.studentId === user._id) ||
              (p.studentName && p.studentName.toLowerCase() === user.name.toLowerCase())
          );
          setProjects(studentProjects);
        }
      } catch (err) {
        console.error('Error fetching student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [user]);

  if (loading) return <LoadingSpinner label="Loading student dashboard..." />;

  const completedCount = projects.filter((p) => p.status === 'Completed').length;
  const inProgressCount = projects.filter((p) => p.status === 'In Progress' || p.status === 'Approved').length;
  const pendingCount = projects.filter((p) => p.status === 'Submitted' || p.status === 'Under Review').length;

  return (
    <div className="space-y-6">
      {/* Welcome Hero */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-950/20">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            Student Innovation Hub
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-2 text-sm text-indigo-100/80 leading-relaxed">
            Manage your project proposals, coordinate with your assigned faculty guide, track status milestones, and leverage the AI Assistant to refine your documentation.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/projects/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 text-xs font-bold hover:bg-indigo-50 transition shadow-sm"
            >
              <FilePlus className="w-4 h-4 text-indigo-600" />
              Submit New Proposal
            </Link>
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700/60 border border-indigo-500/40 text-white text-xs font-bold hover:bg-indigo-700 transition"
            >
              <Sparkles className="w-4 h-4 text-indigo-300" />
              Launch AI Assistant
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Submissions"
          value={projects.length}
          icon={FolderKanban}
          color="indigo"
          subtitle="Your submitted proposals"
        />
        <StatsCard
          title="Active Projects"
          value={inProgressCount}
          icon={Clock}
          color="blue"
          subtitle="Approved or in progress"
        />
        <StatsCard
          title="Pending Reviews"
          value={pendingCount}
          icon={Clock}
          color="amber"
          subtitle="Awaiting guide action"
        />
        <StatsCard
          title="Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Validated & finalized"
        />
      </div>

      {/* Projects List Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              My Academic Projects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track the current evaluation phase and assigned faculty guides
            </p>
          </div>
          <Link
            to="/projects"
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            title="No project proposals submitted yet"
            description="Get started by submitting your academic project idea. You can also generate an abstract using our AI assistant."
            actionLabel="Submit First Proposal"
            onAction={() => (window.location.href = '/projects/new')}
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {projects.map((proj) => (
              <div
                key={proj._id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                      {proj.projectId}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {proj.projectTitle}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>Tech: <strong className="text-slate-700 dark:text-slate-300">{proj.technology}</strong></span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      Guide: {proj.guideName || 'Unassigned'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      {proj.documents?.length || 0} Docs
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <StatusBadge status={proj.status} />
                  <Link
                    to={`/projects/${proj._id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
