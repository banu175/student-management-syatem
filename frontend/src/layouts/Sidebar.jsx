import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  FilePlus2,
  Sparkles,
  Users,
  UserCheck,
  MessageSquareText,
  Activity,
  UserCircle,
  GraduationCap,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const navLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['student', 'guide', 'admin'],
    },
    {
      to: '/projects',
      label: role === 'student' ? 'My Projects' : role === 'guide' ? 'Assigned Projects' : 'All Projects',
      icon: FolderKanban,
      roles: ['student', 'guide', 'admin'],
    },
    {
      to: '/projects/new',
      label: 'New Proposal',
      icon: FilePlus2,
      roles: ['student', 'admin'],
    },
    {
      to: '/tracking',
      label: 'Project Tracking',
      icon: Activity,
      roles: ['student', 'guide', 'admin'],
    },
    {
      to: '/feedback',
      label: role === 'guide' ? 'Reviews & Feedback' : 'Guide Feedback',
      icon: MessageSquareText,
      roles: ['student', 'guide', 'admin'],
    },
    {
      to: '/ai-assistant',
      label: 'AI Project Assistant',
      icon: Sparkles,
      roles: ['student', 'guide', 'admin'],
      highlight: true,
    },
    {
      to: '/guide-assignment',
      label: 'Assign Guides',
      icon: UserCheck,
      roles: ['admin'],
    },
    {
      to: '/users',
      label: 'User Directory',
      icon: Users,
      roles: ['admin'],
    },
    {
      to: '/profile',
      label: 'My Profile',
      icon: UserCircle,
      roles: ['student', 'guide', 'admin'],
    },
  ];

  const filteredLinks = navLinks.filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              UniProject
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                v1.0
              </span>
            </h1>
            <p className="text-[11px] font-medium text-slate-400">Project Management</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform Menu
          </div>
          {filteredLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                      : item.highlight
                      ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.highlight && (
                  <span className="ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-500">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Role & Session Info footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 text-xs">
            <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
              {user?.name}
            </div>
            <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span className="capitalize">{role} Account</span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
