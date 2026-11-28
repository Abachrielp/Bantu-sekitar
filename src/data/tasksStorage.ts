import { TaskItem, UserProfile } from '../types';
import { INITIAL_TASKS, NEARBY_HELPERS } from './initialData';

const STORAGE_KEY_TASKS = 'bantutetangga_tasks_data';
const STORAGE_KEY_HELPERS = 'bantutetangga_helpers_data';

export function getStoredTasks(): TaskItem[] {
  if (typeof window === 'undefined') return INITIAL_TASKS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(INITIAL_TASKS));
      return INITIAL_TASKS;
    }
    const parsed: TaskItem[] = JSON.parse(raw);
    const hasOldData = parsed.some((t) => t.locationName?.includes('Komplek') || t.locationName?.includes('RW'));
    if (hasOldData) {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(INITIAL_TASKS));
      return INITIAL_TASKS;
    }
    return parsed;
  } catch {
    return INITIAL_TASKS;
  }
}

export function saveAllTasks(tasks: TaskItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks', err);
  }
}

export function updateStoredTask(updatedTask: TaskItem): TaskItem[] {
  const current = getStoredTasks();
  const next = current.map((t) => (t.id === updatedTask.id ? updatedTask : t));
  saveAllTasks(next);
  return next;
}

export function deleteStoredTask(taskId: string): TaskItem[] {
  const current = getStoredTasks();
  const next = current.filter((t) => t.id !== taskId);
  saveAllTasks(next);
  return next;
}

export function resetTasksToDefault(): TaskItem[] {
  if (typeof window === 'undefined') return INITIAL_TASKS;
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(INITIAL_TASKS));
  } catch (err) {
    console.error('Failed to reset tasks', err);
  }
  return INITIAL_TASKS;
}

export function getStoredHelpers(): UserProfile[] {
  if (typeof window === 'undefined') return NEARBY_HELPERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HELPERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_HELPERS, JSON.stringify(NEARBY_HELPERS));
      return NEARBY_HELPERS;
    }
    const parsed: UserProfile[] = JSON.parse(raw);
    const hasOldData = parsed.some((h) => h.neighborhood?.includes('Komplek') || h.bio?.includes('Komplek'));
    if (hasOldData) {
      localStorage.setItem(STORAGE_KEY_HELPERS, JSON.stringify(NEARBY_HELPERS));
      return NEARBY_HELPERS;
    }
    return parsed;
  } catch {
    return NEARBY_HELPERS;
  }
}

export function saveAllHelpers(helpers: UserProfile[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_HELPERS, JSON.stringify(helpers));
  } catch (err) {
    console.error('Failed to save helpers', err);
  }
}

export function resetHelpersToDefault(): UserProfile[] {
  if (typeof window === 'undefined') return NEARBY_HELPERS;
  try {
    localStorage.setItem(STORAGE_KEY_HELPERS, JSON.stringify(NEARBY_HELPERS));
  } catch (err) {
    console.error('Failed to reset helpers', err);
  }
  return NEARBY_HELPERS;
}
