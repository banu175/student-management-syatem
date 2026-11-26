import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { MessageSquare, Star, User, FolderKanban, Plus, CheckCircle2 } from 'lucide-react';

export const FeedbackPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // New feedback modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [comments, setComments] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const resProjects = await api.get('/projects');
      if (resProjects.data.success) {
        const projs = resProjects.data.projects || [];
        setProjects(projs);
        if (projs.length > 0) setSelectedProjectId(projs[0]._id);

        // Fetch feedback for all projects
        const feedbackPromises = projs.map((p) =>
          api.get(`/projects/${p._id}/feedback`).then((r) => ({
            projectId: p._id,
            projectCode: p.projectId,
            projectTitle: p.projectTitle,
            items: r.data.feedbacks || [],
          }))
        );

        const results = await Promise.all(feedbackPromises);
        const aggregated = results.flatMap((r) =>
          r.items.map((item) => ({
            ...item,
            projectCode: r.projectCode,
            projectTitle: r.projectTitle,
          }))
        );

        // Sort newest first
        aggregated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setFeedbacks(aggregated);
      }
    } catch (err) {
      console.error('Error fetching feedback page data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateFeedback = async (e) => {
    e.preventDefault();
    if (!selectedProjectId || !comments.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/projects/${selectedProjectId}/feedback`, {
        comments,
        rating,
      });
      setModalOpen(false);
      setComments('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading faculty feedback portal..." />;

  const canAdd = user?.role === 'guide' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            Academic Reviews & Feedback (Req 9)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Faculty mentor observations, milestone ratings, and corrective guidance
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition"
          >
            <Plus className="w-4 h-4" />
            Submit Feedback
          </button>
        )}
      </div>

      {feedbacks.length === 0 ? (
        <EmptyState
          title="No evaluations recorded yet"
          description="Guides can review assigned student deliverables and record star ratings."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbacks.map((fb) => (
            <div
              key={fb._id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                    {fb.projectCode}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                    {fb.projectTitle}
                  </span>
                </div>
                <div className="flex text-amber-500">
                  {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed font-sans">
                "{fb.comments}"
              </p>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Mentor: {fb.guideName}
                </span>
                <span>{new Date(fb.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: New Feedback */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Project Evaluation Feedback"
      >
        <form onSubmit={handleCreateFeedback} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Select Project
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-emerald-500"
            >
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectId} - {p.projectTitle} ({p.studentName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Star Rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm"
            >
              <option value="5">⭐⭐⭐⭐⭐ 5 - Exceptional Work</option>
              <option value="4">⭐⭐⭐⭐ 4 - Good Performance</option>
              <option value="3">⭐⭐⭐ 3 - Satisfactory Progress</option>
              <option value="2">⭐⭐ 2 - Incomplete Milestones</option>
              <option value="1">⭐ 1 - Deficient / Re-viva Required</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Mentor Evaluation Comments
            </label>
            <textarea
              required
              rows={4}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Highlight strengths, architecture flaws, milestone compliance, and next sprint directives..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30"
            >
              {submitting ? 'Submitting...' : 'Post Evaluation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
