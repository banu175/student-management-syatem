import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Activity, CheckCircle, Clock, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';

const STAGES = [
  { key: 'Submitted', label: '1. Proposal Submitted', desc: 'Initial project document registered' },
  { key: 'Under Review', label: '2. Faculty Review', desc: 'Assigned guide evaluating feasibility' },
  { key: 'Approved', label: '3. Proposal Approved', desc: 'Cleared to begin active development' },
  { key: 'In Progress', label: '4. Active Implementation', desc: 'Coding, testing & milestone reviews' },
  { key: 'Completed', label: '5. Evaluated & Completed', desc: 'Final viva & documentation approved' },
];

export const ProjectTrackingPage = () => {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        if (res.data.success && res.data.projects?.length > 0) {
          setProjects(res.data.projects);
          setSelectedId(res.data.projects[0]._id);
        }
      } catch (err) {
        console.error('Error fetching projects for tracking:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return <LoadingSpinner label="Loading tracking timeline..." />;
  if (projects.length === 0) return <EmptyState title="No projects available to track" />;

  const activeProject = projects.find((p) => p._id === selectedId) || projects[0];

  const getStageStatus = (stageKey) => {
    const order = ['Submitted', 'Under Review', 'Approved', 'In Progress', 'Completed'];
    const currentIdx = order.indexOf(activeProject.status);
    const stageIdx = order.indexOf(stageKey);

    if (activeProject.status === 'Rejected') return 'rejected';
    if (activeProject.status === 'On Hold') {
      if (stageKey === 'In Progress') return 'on-hold';
    }

    if (currentIdx >= stageIdx && stageIdx !== -1) return 'done';
    if (stageIdx === currentIdx + 1) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          Project Milestone Tracking
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Monitor the lifecycle progression and stage gate validation for all student proposals
        </p>
      </div>

      {/* Selector & Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Select Project to Track
        </label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full sm:w-96 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-indigo-500"
        >
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.projectId} - {p.projectTitle} ({p.studentName})
            </option>
          ))}
        </select>

        <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {activeProject.projectId}
              </span>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {activeProject.projectTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Lead: <strong>{activeProject.studentName}</strong> • Guide:{' '}
              <strong>{activeProject.guideName || 'Unassigned'}</strong> • Stack:{' '}
              <strong>{activeProject.technology}</strong>
            </p>
          </div>
          <StatusBadge status={activeProject.status} />
        </div>
      </div>

      {/* Progression Flow Timeline */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">
          Stage-Gate Progression Timeline
        </h3>

        <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-200 dark:border-slate-800 space-y-8">
          {STAGES.map((st, index) => {
            const state = getStageStatus(st.key);
            return (
              <div key={st.key} className="relative group">
                {/* Node icon indicator */}
                <div
                  className={`absolute -left-[33px] sm:-left-[41px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition ${
                    state === 'done'
                      ? 'bg-emerald-500 text-white border-emerald-500'
                      : state === 'current'
                      ? 'bg-indigo-600 text-white border-indigo-600 ring-4 ring-indigo-500/20'
                      : state === 'on-hold'
                      ? 'bg-amber-500 text-white border-amber-500'
                      : state === 'rejected'
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'bg-white dark:bg-slate-900 text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {state === 'done' ? (
                    <CheckCircle className="w-3.5 h-3.5" />
                  ) : state === 'current' ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-xs font-bold uppercase tracking-wider ${
                        state === 'done' || state === 'current'
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400'
                      }`}
                    >
                      {st.label}
                    </h4>
                    {state === 'done' && (
                      <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded">
                        Completed
                      </span>
                    )}
                    {state === 'current' && (
                      <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.2 rounded animate-pulse">
                        In Progress
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {st.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
