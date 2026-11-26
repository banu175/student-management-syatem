import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, Building, Hash, GraduationCap, Key, CheckCircle2 } from 'lucide-react';

export const ProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
          Academic User Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review your registered identity, role authorization tier, and departmental affiliation
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-extrabold text-2xl uppercase shadow-lg shadow-indigo-600/30">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {user?.name}
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                {user?.role} tier
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {user?.department || 'Computer Science & Engineering'}
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-500" />
              Assigned System Role
            </span>
            <span className="font-bold text-slate-900 dark:text-white capitalize block">
              {user?.role}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-emerald-500" />
              Department
            </span>
            <span className="font-bold text-slate-900 dark:text-white block">
              {user?.department || 'Engineering'}
            </span>
          </div>

          {user?.studentId && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-amber-500" />
                Student Roll / ID
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white block">
                {user.studentId}
              </span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-purple-500" />
              Authentication Mechanism
            </span>
            <span className="font-bold text-slate-900 dark:text-white block">
              JSON Web Token (HMAC-SHA256)
            </span>
          </div>
        </div>

        {/* Security & Access Capabilities */}
        <div className="mt-6 p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs">
          <h3 className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Active Role Capabilities & Permissions
          </h3>
          <ul className="space-y-1 text-slate-600 dark:text-slate-400 list-disc list-inside">
            {user?.role === 'admin' ? (
              <>
                <li>Full CRUD access to all university student projects</li>
                <li>Assign faculty guides to student projects (Req 6)</li>
                <li>System user account provisioning and deletion</li>
                <li>Aggregated dashboard telemetry and MongoDB analytics</li>
              </>
            ) : user?.role === 'guide' ? (
              <>
                <li>Review assigned mentee project proposals</li>
                <li>Update development milestone statuses (Req 8)</li>
                <li>Deliver structured rating evaluations and feedback (Req 9)</li>
                <li>Leverage local Ollama AI Assistant for review prompts</li>
              </>
            ) : (
              <>
                <li>Submit new academic project proposals (Req 1)</li>
                <li>Edit personal project deliverables (Req 4)</li>
                <li>Upload specification documents and attachments (Req 7)</li>
                <li>Track milestone lifecycle status and review guide feedback</li>
                <li>Access AI Assistant for abstract and title suggestions</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};
