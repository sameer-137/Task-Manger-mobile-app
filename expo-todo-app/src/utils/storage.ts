import AsyncStorage from '@react-native-async-storage/async-storage';
import { Category, PersistedTodoData, Task } from '../types';

const STORAGE_KEY = '@taskflow/todo_data_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-personal',
    name: 'Personal',
    color: '#4338CA',
    isDefault: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'cat-work',
    name: 'Work',
    color: '#0F766E',
    isDefault: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'cat-shopping',
    name: 'Shopping',
    color: '#B45309',
    isDefault: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Finalize sprint roadmap',
    description: 'Align Q1 deliverables with mobile engineering and QA.',
    categoryId: 'cat-work',
    dueDate: '2026-12-18',
    completed: false,
    createdAt: '2026-12-09T10:00:00.000Z',
    updatedAt: '2026-12-09T10:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Pick up coffee beans and oat milk',
    description: 'Check local roaster for single-origin medium roast.',
    categoryId: 'cat-shopping',
    dueDate: '2026-12-12',
    completed: false,
    createdAt: '2026-12-09T11:30:00.000Z',
    updatedAt: '2026-12-09T11:30:00.000Z',
  },
  {
    id: 'task-3',
    title: 'Book annual dental checkup',
    description: '',
    categoryId: 'cat-personal',
    completed: true,
    createdAt: '2026-12-08T15:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
];

/**
 * Loads tasks and categories from AsyncStorage.
 * Seeds default categories and sample tasks on first launch.
 */
export async function loadTodoData(): Promise<PersistedTodoData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    const seed: PersistedTodoData = {
      tasks: INITIAL_TASKS,
      categories: DEFAULT_CATEGORIES,
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  const parsed = JSON.parse(raw) as Partial<PersistedTodoData>;
  const categories =
    Array.isArray(parsed.categories) && parsed.categories.length > 0
      ? parsed.categories
      : DEFAULT_CATEGORIES;
  const tasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];

  return { tasks, categories };
}

/**
 * Persists tasks and categories atomically to AsyncStorage.
 */
export async function saveTodoData(data: PersistedTodoData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Clears all saved data and restores default categories.
 */
export async function resetTodoStorage(): Promise<PersistedTodoData> {
  const resetData: PersistedTodoData = {
    tasks: [],
    categories: DEFAULT_CATEGORIES,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(resetData));
  return resetData;
}
