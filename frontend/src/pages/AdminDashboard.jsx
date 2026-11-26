import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { StatsCard } from '../components/StatsCard';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  FolderKanban,
  Users,
  GraduationCap,
  Clock,
  CheckCircle2,
  UserCheck,
  ArrowRight,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.data.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner label="Aggregating MongoDB statistics..." />;

  const stats = data?.stats || {};
  const chartData = data?.statusChartData || [];
  const recentProjects = data?.recentActivity?.recentProjects || [];
  const recentFeedbacks = data?.recentActivity?.recentFeedbacks || [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            System Administration
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Academic Operations Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time MongoDB metrics across students, faculty guides, and project lifecycles
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/guide-assignment"
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition"
          >
            <UserCheck className="w-4 h-4" />
            Assign Guides
          </Link>
          <Link
            to="/users"
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition"
          >
            Manage Users
          </Link>
        </div>
      </div>

      {/* Primary Metrics Grid (Section 9 Requirement) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects ?? 0}
          icon={FolderKanban}
          color="indigo"
          subtitle="All submitted records"
        />
        <StatsCard
          title="Pending Review"
          value={stats.pendingProjects ?? 0}
          icon={Clock}
          color="amber"
          subtitle="Submitted & under review"
        />
        <StatsCard
          title="In Progress"
          value={stats.inProgressProjects ?? 0}
          icon={TrendingUp}
          color="purple"
          subtitle="Active development"
        />
        <StatsCard
          title="Completed"
          value={stats.completedProjects ?? 0}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Finalized & approved"
        />
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          title="Total Students"
          value={stats.totalStudents ?? 0}
          icon={GraduationCap}
          color="blue"
          subtitle="Enrolled student accounts"
        />
        <StatsCard
          title="Total Guides"
          value={stats.totalGuides ?? 0}
          icon={Users}
          color="teal"
          subtitle="Faculty mentors registered"
        />
        <StatsCard
          title="Approved Proposals"
          value={stats.approvedProjects ?? 0}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Proposals cleared for build"
        />
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Project Status Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live lifecycle status breakdown from MongoDB
            </p>
          </div>
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
            Real-time Aggregation
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                interval={0}
                angle={-15}
                textAnchor="end"
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#f8fafc',
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || '#4f46e5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Submissions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Recent Project Proposals
            </h3>
            <Link to="/projects" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {recentProjects.map((p) => (
              <div key={p._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                      {p.projectId}
                    </span>
                    <span className="truncate max-w-[200px]">{p.projectTitle}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    by {p.studentName} • {p.technology}
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Mentor Feedback */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Latest Faculty Reviews
            </h3>
            <Link to="/feedback" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
            {recentFeedbacks.map((f) => (
              <div key={f._id} className="py-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {f.guideName}
                  </span>
                  <span className="text-amber-500 font-bold">
                    {'⭐'.repeat(f.rating || 5)}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 line-clamp-2">
                  "{f.comments}"
                </p>
                <div className="text-[10px] text-slate-400">
                  Project: {f.projectId?.projectTitle || 'Project Review'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
