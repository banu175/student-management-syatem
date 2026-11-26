import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { StatsCard } from '../components/StatsCard';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Sparkles,
  MessageSquare,
  ArrowRight,
  User,
  Check,
  XCircle,
  FileText,
} from 'lucide-react';

export const GuideDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Feedback quick modal
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);

  const fetchGuideProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (res.data.success) {
        // Filter projects assigned to this guide
        const assigned = (res.data.projects || []).filter(
          (p) =>
            (p.guideId && p.guideId === user._id) ||
            (p.guideName && p.guideName.toLowerCase().includes(user.name.toLowerCase()))
        );
        setProjects(assigned);
      }
    } catch (err) {
      console.error('Error fetching guide projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuideProjects();
  }, [user]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedProject || !newStatus) return;
    setUpdating(true);
    try {
      await api.put(`/projects/${selectedProject._id}/status`, { status: newStatus });
      setStatusModalOpen(false);
      fetchGuideProjects();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddFeedback = async (e) => {
    e.preventDefault();
    if (!selectedProject || !feedbackComments.trim()) return;
    setUpdating(true);
    try {
      await api.post(`/projects/${selectedProject._id}/feedback`, {
        comments: feedbackComments,
        rating: feedbackRating,
      });
      setFeedbackModalOpen(false);
      setFeedbackComments('');
      fetchGuideProjects();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading faculty guide portal..." />;

  const pendingReviewCount = projects.filter((p) => p.status === 'Submitted' || p.status === 'Under Review').length;
  const inProgressCount = projects.filter((p) => p.status === 'In Progress' || p.status === 'Approved').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Welcome Hero */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl shadow-teal-950/20">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-3">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            Faculty Mentorship & Evaluation Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.name}!
          </h1>
          <p className="mt-2 text-sm text-emerald-100/80 leading-relaxed">
            Review assigned student proposals, assess technical milestones, deliver constructive ratings & feedback, and advance project statuses.
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Assigned Projects"
          value={projects.length}
          icon={FolderKanban}
          color="emerald"
          subtitle="Total assigned mentees"
        />
        <StatsCard
          title="Pending Reviews"
          value={pendingReviewCount}
          icon={Clock}
          color="amber"
          subtitle="Proposals awaiting action"
        />
        <StatsCard
          title="In Development"
          value={inProgressCount}
          icon={FolderKanban}
          color="indigo"
          subtitle="Active implementation"
        />
        <StatsCard
          title="Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="teal"
          subtitle="Successfully graduated"
        />
      </div>

      {/* Assigned Projects Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Assigned Mentorship Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update project milestones and provide structured evaluation feedback
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {projects.length} Projects Active
          </span>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            title="No projects currently assigned"
            description="The academic administrator has not allocated any student projects to your queue yet."
          />
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Project</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Technology</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Docs</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projects.map((proj) => (
                  <tr key={proj._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded text-[11px] border border-indigo-200 dark:border-indigo-800">
                          {proj.projectId}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {proj.projectTitle}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {proj.studentName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                      {proj.technology}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={proj.status} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {proj.documents?.length || 0} attached
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedProject(proj);
                            setNewStatus(proj.status);
                            setStatusModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-xs font-bold transition"
                          title="Update Status"
                        >
                          Status
                        </button>
                        <button
                          onClick={() => {
                            setSelectedProject(proj);
                            setFeedbackModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-xs font-bold transition"
                          title="Provide Feedback"
                        >
                          Feedback
                        </button>
                        <Link
                          to={`/projects/${proj._id}`}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition"
                        >
                          Details
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: Update Status (Requirement 8) */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title={`Update Project Status: ${selectedProject?.projectTitle || ''}`}
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Select Progress Phase
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStatusModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Submit Feedback (Requirement 9) */}
      <Modal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title={`Mentor Feedback: ${selectedProject?.projectTitle || ''}`}
      >
        <form onSubmit={handleAddFeedback} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Rating (1 - 5 Stars)
            </label>
            <select
              value={feedbackRating}
              onChange={(e) => setFeedbackRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500"
            >
              <option value="5">⭐⭐⭐⭐⭐ 5 - Exceptional Work</option>
              <option value="4">⭐⭐⭐⭐ 4 - Very Good / Minor Refinements</option>
              <option value="3">⭐⭐⭐ 3 - Satisfactory / Needs Improvement</option>
              <option value="2">⭐⭐ 2 - Inadequate / Major Revisions Required</option>
              <option value="1">⭐ 1 - Unsatisfactory</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Mentor Evaluation Comments & Recommendations
            </label>
            <textarea
              required
              rows={4}
              value={feedbackComments}
              onChange={(e) => setFeedbackComments(e.target.value)}
              placeholder="Detail suggestions, architecture critique, test benchmarks, or milestone approval notes..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition disabled:opacity-50"
            >
              {updating ? 'Saving...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
