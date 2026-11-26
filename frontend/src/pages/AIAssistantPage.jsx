import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  Sparkles,
  Bot,
  FileText,
  Lightbulb,
  Cpu,
  Calendar,
  HelpCircle,
  CheckCircle2,
  Copy,
  Check,
  RotateCw,
  ShieldAlert,
} from 'lucide-react';

export const AIAssistantPage = () => {
  const [activeTab, setActiveTab] = useState('abstract');
  const [ollamaStatus, setOllamaStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [response, setResponse] = useState(null);

  // Form inputs
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState('');
  const [technology, setTechnology] = useState('');
  const [description, setDescription] = useState('');
  const [concept, setConcept] = useState('');
  const [milestones, setMilestones] = useState('');

  const checkStatus = async () => {
    try {
      setLoadingStatus(true);
      const res = await api.get('/ai/status');
      if (res.data.success) {
        setOllamaStatus(res.data.status);
      }
    } catch (err) {
      setOllamaStatus({ running: false, error: 'Ollama service offline' });
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setResponse(null);

    const params = {
      title,
      domain,
      technology,
      description,
      concept,
      milestones,
    };

    try {
      const res = await api.post('/ai/assistant', {
        feature: activeTab,
        params,
      });

      if (res.data.success) {
        setResponse(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'AI request failed');
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!response?.result) return;
    navigator.clipboard.writeText(response.result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const features = [
    { id: 'abstract', label: 'Generate Abstract', icon: FileText, desc: 'Draft academic abstract' },
    { id: 'suggest-title', label: 'Suggest Titles', icon: Lightbulb, desc: 'Creative project titles' },
    { id: 'tech-recommend', label: 'Recommend Tech', icon: Cpu, desc: 'Tailored stack architecture' },
    { id: 'dev-plan', label: 'Development Plan', icon: Calendar, desc: '4-phase 8-week roadmap' },
    { id: 'explain-concept', label: 'Explain Concept', icon: HelpCircle, desc: 'Architecture & code pattern' },
    { id: 'review-description', label: 'Review Description', icon: CheckCircle2, desc: 'Rubric audit & critique' },
    { id: 'progress-summary', label: 'Weekly Summary', icon: Sparkles, desc: 'Sprint report for guide' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-indigo-950/20">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-indigo-200 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Local Academic Intelligence Engine
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            AI Project Assistant (Section 7)
          </h1>
          <p className="text-xs text-indigo-100/80 mt-1 max-w-xl leading-relaxed">
            Privacy-first local AI execution powered by Ollama HTTP API with built-in zero-latency rule engine fallback. Student data never leaves your infrastructure.
          </p>
        </div>

        {/* Ollama Status Badge */}
        <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400 font-medium">Ollama Service:</span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  ollamaStatus?.running ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="font-bold text-white">
                {ollamaStatus?.running ? 'Running Locally' : 'Fallback Engine Ready'}
              </span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400">
            Model: <strong className="text-indigo-300">{ollamaStatus?.activeModel || 'llama3'}</strong>
          </div>
        </div>
      </div>

      {/* Feature Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {features.map((f) => {
          const Icon = f.icon;
          const isActive = activeTab === f.id;
          return (
            <button
              key={f.id}
              onClick={() => {
                setActiveTab(f.id);
                setResponse(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid: Form Left, AI Response Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs mb-4">
            Task Parameters: {features.find((f) => f.id === activeTab)?.label}
          </h2>

          <form onSubmit={handleGenerate} className="space-y-4">
            {(activeTab === 'abstract' || activeTab === 'suggest-title' || activeTab === 'tech-recommend' || activeTab === 'dev-plan' || activeTab === 'progress-summary') && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Project Title or Working Topic
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Smart Campus Waste Sorting via Computer Vision"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {(activeTab === 'suggest-title' || activeTab === 'abstract') && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Domain / Field of Study
                </label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="e.g. Healthcare AI, Distributed Ledger, IoT Robotics"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {(activeTab === 'abstract' || activeTab === 'dev-plan') && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Primary Technology Stack
                </label>
                <input
                  type="text"
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                  placeholder="e.g. React, Node.js, MongoDB, OpenCV"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {(activeTab === 'tech-recommend' || activeTab === 'review-description' || activeTab === 'abstract') && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Project Description / Problem Statement
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly state the motivation, core problem, intended target users, and expected system deliverables..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>
            )}

            {activeTab === 'explain-concept' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Technical Concept to Explain
                </label>
                <input
                  type="text"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  placeholder="e.g. JWT Refresh Tokens vs Sessions, MongoDB Sharding, Docker Volumes"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {activeTab === 'progress-summary' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Completed Milestones This Week
                </label>
                <textarea
                  rows={3}
                  value={milestones}
                  onChange={(e) => setMilestones(e.target.value)}
                  placeholder="e.g. Integrated bcrypt user password hashing, wired project status route, unit tested document uploads..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 font-mono"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={generating}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {generating ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate with Academic AI
                </>
              )}
            </button>
          </form>
        </div>

        {/* AI Output Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Assistant Output
                </h3>
              </div>
              {response && (
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      response.source === 'ollama'
                        ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    Engine: {response.source}
                  </span>
                  <button
                    onClick={copyToClipboard}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    title="Copy Markdown"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4">
              {generating ? (
                <LoadingSpinner label="AI Assistant analyzing input..." />
              ) : response?.result ? (
                <div className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-mono bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800 max-h-[480px] overflow-y-auto">
                  {response.result}
                </div>
              ) : (
                <div className="py-20 text-center text-xs text-slate-400">
                  Fill in the parameters on the left and click "Generate with Academic AI" to inspect the output.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
            <span>Configurable Model: {ollamaStatus?.activeModel || 'llama3'}</span>
            <span>Zero external API keys • 100% On-Premise Privacy</span>
          </div>
        </div>
      </div>
    </div>
  );
};
