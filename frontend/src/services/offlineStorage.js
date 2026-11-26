// Offline local synchronization cache for read-only project access
const CACHE_KEY_PROJECTS = 'uniproject_cached_projects';
const CACHE_KEY_STATS = 'uniproject_cached_stats';

export const saveProjectsToOfflineCache = (projects) => {
  try {
    localStorage.setItem(CACHE_KEY_PROJECTS, JSON.stringify({
      timestamp: Date.now(),
      data: projects,
    }));
  } catch (e) {
    console.warn('Failed to cache projects locally:', e);
  }
};

export const getProjectsFromOfflineCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY_PROJECTS);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};

export const saveStatsToOfflineCache = (stats) => {
  try {
    localStorage.setItem(CACHE_KEY_STATS, JSON.stringify({
      timestamp: Date.now(),
      data: stats,
    }));
  } catch (e) {
    console.warn('Failed to cache stats locally:', e);
  }
};

export const getStatsFromOfflineCache = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY_STATS);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};
