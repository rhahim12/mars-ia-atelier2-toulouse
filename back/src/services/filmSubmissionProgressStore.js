import { randomUUID } from 'crypto';

const TASK_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const CLEANUP_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

const tasks = new Map();

const nowIso = () => new Date().toISOString();

const normalizeProgress = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  if (parsed < 0) return 0;
  if (parsed > 100) return 100;
  return Math.round(parsed);
};

const toTaskView = (task) => {
  if (!task) return null;
  return {
    id: task.id,
    user_id: task.user_id,
    status: task.status,
    progress: task.progress,
    stage: task.stage,
    message: task.message,
    result: task.result ?? null,
    error: task.error ?? null,
    created_at: task.created_at,
    updated_at: task.updated_at,
    completed_at: task.completed_at ?? null,
  };
};

export const createFilmSubmissionTask = ({ userId, initialMessage } = {}) => {
  const id = randomUUID();
  const timestamp = nowIso();
  const normalizedUserId = Number.isFinite(Number(userId)) ? Number(userId) : null;

  const task = {
    id,
    user_id: normalizedUserId,
    status: 'processing',
    progress: 0,
    stage: 'queued',
    message: initialMessage || 'Soumission planifiée.',
    result: null,
    error: null,
    created_at: timestamp,
    updated_at: timestamp,
    completed_at: null,
  };

  tasks.set(id, task);
  return toTaskView(task);
};

export const updateFilmSubmissionTask = (taskId, patch = {}) => {
  const task = tasks.get(taskId);
  if (!task) return null;

  if (patch.status) task.status = String(patch.status);
  if (patch.stage !== undefined) task.stage = patch.stage;
  if (patch.message !== undefined) task.message = patch.message;
  if (patch.result !== undefined) task.result = patch.result;
  if (patch.error !== undefined) task.error = patch.error;
  if (patch.progress !== undefined) task.progress = normalizeProgress(patch.progress);
  task.updated_at = nowIso();

  tasks.set(taskId, task);
  return toTaskView(task);
};

export const completeFilmSubmissionTask = (taskId, result = null) => {
  const task = tasks.get(taskId);
  if (!task) return null;

  task.status = 'completed';
  task.progress = 100;
  task.stage = 'completed';
  task.message = 'Soumission terminée.';
  task.result = result;
  task.error = null;
  task.updated_at = nowIso();
  task.completed_at = task.updated_at;
  tasks.set(taskId, task);
  return toTaskView(task);
};

export const failFilmSubmissionTask = (taskId, error) => {
  const task = tasks.get(taskId);
  if (!task) return null;

  task.status = 'failed';
  task.stage = 'failed';
  task.message = error?.message || 'Soumission échouée.';
  task.error = error || { message: 'Soumission échouée.' };
  task.updated_at = nowIso();
  task.completed_at = task.updated_at;
  tasks.set(taskId, task);
  return toTaskView(task);
};

export const getFilmSubmissionTask = (taskId) => {
  const task = tasks.get(taskId);
  return toTaskView(task);
};

const cleanupExpiredTasks = () => {
  const now = Date.now();
  for (const [taskId, task] of tasks.entries()) {
    const refDate = task.completed_at || task.updated_at || task.created_at;
    const refTime = Date.parse(refDate);
    if (!Number.isFinite(refTime)) continue;
    if (now - refTime > TASK_TTL_MS) {
      tasks.delete(taskId);
    }
  }
};

const cleanupTimer = setInterval(cleanupExpiredTasks, CLEANUP_INTERVAL_MS);
if (typeof cleanupTimer.unref === 'function') {
  cleanupTimer.unref();
}
