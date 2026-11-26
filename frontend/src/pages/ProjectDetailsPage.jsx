import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';
import {
  ArrowLeft,
  Calendar,
  Cpu,
  User,
  UserCheck,
  Upload,
  FileText,
  MessageSquare,
  Sparkles,
  Edit3,
  Trash2,
  Download,
  CheckCircle,
  Star,
} from 'lucide-react';

export const ProjectDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Document Upload State
  const [file, setFile] = useState(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Status Modal State
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Feedback Modal State
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/projects/${id}`);
      if (res.data.success) {
        setProject(res.data.project);
        setFeedbacks(res.data.feedbacks || []);
        setSelectedStatus(res.data.project.status);
      }
    } catch (err) {
      console.error('Error fetching project:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  // Requirement 7: Document Upload
  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploadingDoc(true);
    setUploadSuccess('');
    const formData = new FormData();
    formData.append('document', file);

    try {
      const res = await api.post(`/projects/${id}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setUploadSuccess('Document uploaded successfully!');
        setFile(null);
        fetchProjectDetails();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploadingDoc(false);
    }
  };

  // Requirement 8: Update Development Status
  const handleStatusChange = async (e) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      await api.put(`/projects/${id}/status`, { status: selectedStatus });
      setStatusModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Requirement 9: Add Feedback
  const handleAddFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackComments.trim()) return;
    setSubmittingFeedback(true);
    try {
      await api.post(`/projects/${id}/feedback`, {
        comments: feedbackComments,
        rating: feedbackRating,
      });
      setFeedbackModalOpen(false);
      setFeedbackComments('');
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Requirement 5: Delete Project
  const handleDelete = async () => {
    if (!window.confirm(`Delete project record '${project.projectId}' permanently?`)) return;
    try {
      await api.delete(`/projects/${project._id}`);
      navigate('/projects');
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    }
  };

  if (loading) return <LoadingSpinner label="Loading project dossier..." />;
  if (!project) return <div>Project not found.</div>;

  const canUpdateStatus = user?.role === 'guide' || user?.role === 'admin';
  const canGiveFeedback = user?.role === 'guide' || user?.role === 'admin';
  const canEdit =
    user?.role === 'admin' ||
    (user?.role === 'student' &&
      (project.studentId === user?._id || project.studentName?.toLowerCase() === user?.name?.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                {project.projectId}
              </span>
              <StatusBadge status={project.status} />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {project.projectTitle}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {canUpdateStatus && (
            <button
              onClick={() => setStatusModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition"
            >
              Update Status (Req 8)
            </button>
          )}
          {canGiveFeedback && (
            <button
              onClick={() => setFeedbackModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition"
            >
              Add Feedback (Req 9)
            </button>
          )}
          {canEdit && (
            <Link
              to={`/projects/${project._id}/edit`}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Edit Project"
            >
              <Edit3 className="w-4 h-4" />
            </Link>
          )}
          {(user?.role === 'admin' || canEdit) && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
              title="Delete Project (Req 5)"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col: Overview & Documents */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs mb-4">
              Academic Project Overview
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block mb-1">Student Lead</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-indigo-500" />
                  {project.studentName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">Faculty Guide</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  {project.guideName || 'Unassigned'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">Technology</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {project.technology}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-1">Submission Date</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {project.submissionDate}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Project Abstract & Specifications
              </h3>
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
                {project.description}
              </div>
            </div>
          </div>

          {/* Requirement 7: Document Uploads & Repository */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Project Documents (Requirement 7)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upload SRS specifications, architecture diagrams, and demonstration reports
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {project.documents?.length || 0} Files
              </span>
            </div>

            {/* Upload form */}
            <form onSubmit={handleDocumentUpload} className="mt-4 flex flex-col sm:flex-row items-center gap-3">
              <input
                type="file"
                required
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-950/60 dark:file:text-indigo-400"
              />
              <button
                type="submit"
                disabled={uploadingDoc || !file}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploadingDoc ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>
            {uploadSuccess && (
              <p className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                ✅ {uploadSuccess}
              </p>
            )}

            {/* Documents List */}
            <div className="mt-5 space-y-2">
              {(!project.documents || project.documents.length === 0) ? (
                <p className="text-xs text-slate-400 italic">No files attached yet.</p>
              ) : (
                project.documents.map((doc, idx) => (
                  <div
                    key={doc._id || idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {doc.originalName || doc.fileName}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <a
                      href={doc.filePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 transition"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Feedbacks & Evaluation Timeline (Requirement 9) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-500" />
                Faculty Reviews (Req 9)
              </h2>
              {canGiveFeedback && (
                <button
                  onClick={() => setFeedbackModalOpen(true)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  + Add
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4">
              {feedbacks.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No feedback recorded yet. Assigned guides can submit review ratings above.
                </p>
              ) : (
                feedbacks.map((fb) => (
                  <div
                    key={fb._id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {fb.guideName}
                      </span>
                      <div className="flex text-amber-500">
                        {Array.from({ length: fb.rating || 5 }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      "{fb.comments}"
                    </p>
                    <span className="text-[10px] text-slate-400 block">
                      {new Date(fb.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Update Status */}
      <Modal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title="Update Development Status (Req 8)"
      >
        <form onSubmit={handleStatusChange} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Select Lifecycle Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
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
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updatingStatus}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              {updatingStatus ? 'Updating...' : 'Save New Status'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Feedback */}
      <Modal
        isOpen={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        title="Submit Faculty Evaluation Feedback (Req 9)"
      >
        <form onSubmit={handleAddFeedback} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Rating
            </label>
            <select
              value={feedbackRating}
              onChange={(e) => setFeedbackRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm"
            >
              <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
              <option value="4">⭐⭐⭐⭐ 4 - Good</option>
              <option value="3">⭐⭐⭐ 3 - Average</option>
              <option value="2">⭐⭐ 2 - Needs Work</option>
              <option value="1">⭐ 1 - Unsatisfactory</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Reviewer Comments
            </label>
            <textarea
              required
              rows={4}
              value={feedbackComments}
              onChange={(e) => setFeedbackComments(e.target.value)}
              placeholder="Enter technical observations, test milestones, or approval conditions..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFeedbackModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingFeedback}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30"
            >
              {submittingFeedback ? 'Saving...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
