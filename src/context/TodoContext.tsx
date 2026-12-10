import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type {
  Category,
  PersistedTodoData,
  Task,
  TaskStatusFilter,
  TodoState,
} from '../../expo-todo-app/src/types';

export type { Category, Task, TaskStatusFilter, TodoState };

const STORAGE_KEY = 'taskflow_mobile_todo_v1';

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

type TodoAction =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: { tasks: Task[]; categories: Category[] } }
  | { type: 'LOAD_ERROR'; payload: string }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_TASK'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'RENAME_CATEGORY'; payload: { id: string; name: string } }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'SET_CATEGORY_FILTER'; payload: string | null }
  | { type: 'SET_STATUS_FILTER'; payload: TaskStatusFilter }
  | { type: 'CLEAR_ERROR' };

const initialState: TodoState = {
  tasks: [],
  categories: DEFAULT_CATEGORIES,
  selectedCategoryId: null,
  statusFilter: 'all',
  isLoading: true,
  error: null,
};

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, isLoading: true, error: null };
    case 'LOAD_SUCCESS':
      return {
        ...state,
        tasks: action.payload.tasks,
        categories: action.payload.categories,
        isLoading: false,
        error: null,
      };
    case 'LOAD_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id ? action.payload : task
        ),
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    case 'TOGGLE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload
            ? {
                ...task,
                completed: !task.completed,
                updatedAt: new Date().toISOString(),
              }
            : task
        ),
      };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'RENAME_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((cat) =>
          cat.id === action.payload.id
            ? { ...cat, name: action.payload.name.trim() }
            : cat
        ),
      };
    case 'DELETE_CATEGORY': {
      const nextFilter =
        state.selectedCategoryId === action.payload
          ? null
          : state.selectedCategoryId;
      return {
        ...state,
        categories: state.categories.filter((cat) => cat.id !== action.payload),
        tasks: state.tasks.map((task) =>
          task.categoryId === action.payload
            ? { ...task, categoryId: null, updatedAt: new Date().toISOString() }
            : task
        ),
        selectedCategoryId: nextFilter,
      };
    }
    case 'SET_CATEGORY_FILTER':
      return { ...state, selectedCategoryId: action.payload };
    case 'SET_STATUS_FILTER':
      return { ...state, statusFilter: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

interface AddTaskInput {
  title: string;
  description?: string;
  categoryId: string | null;
  dueDate?: string;
}

interface UpdateTaskInput extends AddTaskInput {
  id: string;
  completed: boolean;
}

interface TodoContextValue {
  state: TodoState;
  filteredTasks: Task[];
  addTask: (input: AddTaskInput) => void;
  updateTask: (input: UpdateTaskInput) => void;
  deleteTask: (taskId: string) => void;
  toggleTask: (taskId: string) => void;
  addCategory: (name: string) => void;
  renameCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  setCategoryFilter: (categoryId: string | null) => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  reloadData: (simulateDelayMs?: number) => void;
  simulateErrorState: () => void;
  resetAllData: () => void;
  restoreDemoData: () => void;
  clearError: () => void;
}

const CATEGORY_PALETTE = [
  '#4338CA',
  '#0F766E',
  '#B45309',
  '#BE123C',
  '#1D4ED8',
  '#6D28D9',
];

const TodoContext = createContext<TodoContextValue | undefined>(undefined);

function readStorage(): PersistedTodoData {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed: PersistedTodoData = {
      tasks: INITIAL_TASKS,
      categories: DEFAULT_CATEGORIES,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  const parsed = JSON.parse(raw) as Partial<PersistedTodoData>;
  return {
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_CATEGORIES,
  };
}

export const TodoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const reloadData = useCallback((simulateDelayMs = 0) => {
    dispatch({ type: 'LOAD_START' });
    const execute = () => {
      try {
        const data = readStorage();
        dispatch({ type: 'LOAD_SUCCESS', payload: data });
      } catch {
        dispatch({
          type: 'LOAD_ERROR',
          payload: 'Unable to read saved tasks from local device storage.',
        });
      }
    };
    if (simulateDelayMs > 0) {
      window.setTimeout(execute, simulateDelayMs);
    } else {
      execute();
    }
  }, []);

  useEffect(() => {
    reloadData(0);
  }, [reloadData]);

  useEffect(() => {
    if (state.isLoading) {
      return;
    }
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tasks: state.tasks, categories: state.categories })
      );
    } catch {
      dispatch({
        type: 'LOAD_ERROR',
        payload: 'Failed to persist changes to local storage.',
      });
    }
  }, [state.tasks, state.categories, state.isLoading]);

  const addTask = useCallback((input: AddTaskInput) => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      categoryId: input.categoryId,
      dueDate: input.dueDate?.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: 'ADD_TASK', payload: newTask });
  }, []);

  const updateTask = useCallback(
    (input: UpdateTaskInput) => {
      const existing = state.tasks.find((t) => t.id === input.id);
      if (!existing) {
        return;
      }
      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          ...existing,
          title: input.title.trim(),
          description: input.description?.trim() || undefined,
          categoryId: input.categoryId,
          dueDate: input.dueDate?.trim() || undefined,
          completed: input.completed,
          updatedAt: new Date().toISOString(),
        },
      });
    },
    [state.tasks]
  );

  const deleteTask = useCallback((taskId: string) => {
    dispatch({ type: 'DELETE_TASK', payload: taskId });
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    dispatch({ type: 'TOGGLE_TASK', payload: taskId });
  }, []);

  const addCategory = useCallback(
    (name: string) => {
      const color =
        CATEGORY_PALETTE[state.categories.length % CATEGORY_PALETTE.length];
      dispatch({
        type: 'ADD_CATEGORY',
        payload: {
          id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim(),
          color,
          createdAt: new Date().toISOString(),
        },
      });
    },
    [state.categories.length]
  );

  const renameCategory = useCallback((id: string, name: string) => {
    dispatch({ type: 'RENAME_CATEGORY', payload: { id, name } });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    dispatch({ type: 'DELETE_CATEGORY', payload: id });
  }, []);

  const setCategoryFilter = useCallback((categoryId: string | null) => {
    dispatch({ type: 'SET_CATEGORY_FILTER', payload: categoryId });
  }, []);

  const setStatusFilter = useCallback((status: TaskStatusFilter) => {
    dispatch({ type: 'SET_STATUS_FILTER', payload: status });
  }, []);

  const simulateErrorState = useCallback(() => {
    dispatch({
      type: 'LOAD_ERROR',
      payload: 'Simulated AsyncStorage read error. Tap Retry to recover.',
    });
  }, []);

  const resetAllData = useCallback(() => {
    const emptySeed: PersistedTodoData = {
      tasks: [],
      categories: DEFAULT_CATEGORIES,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(emptySeed));
    dispatch({ type: 'LOAD_SUCCESS', payload: emptySeed });
  }, []);

  const restoreDemoData = useCallback(() => {
    const demoSeed: PersistedTodoData = {
      tasks: INITIAL_TASKS,
      categories: DEFAULT_CATEGORIES,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoSeed));
    dispatch({ type: 'LOAD_SUCCESS', payload: demoSeed });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const filteredTasks = useMemo(() => {
    return state.tasks.filter((task) => {
      const matchesCategory =
        state.selectedCategoryId === null ||
        task.categoryId === state.selectedCategoryId;
      const matchesStatus =
        state.statusFilter === 'all' ||
        (state.statusFilter === 'active' && !task.completed) ||
        (state.statusFilter === 'completed' && task.completed);
      return matchesCategory && matchesStatus;
    });
  }, [state.tasks, state.selectedCategoryId, state.statusFilter]);

  const value = useMemo<TodoContextValue>(
    () => ({
      state,
      filteredTasks,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addCategory,
      renameCategory,
      deleteCategory,
      setCategoryFilter,
      setStatusFilter,
      reloadData,
      simulateErrorState,
      resetAllData,
      restoreDemoData,
      clearError,
    }),
    [
      state,
      filteredTasks,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      addCategory,
      renameCategory,
      deleteCategory,
      setCategoryFilter,
      setStatusFilter,
      reloadData,
      simulateErrorState,
      resetAllData,
      restoreDemoData,
      clearError,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export function useTodo(): TodoContextValue {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodo must be used within a TodoProvider');
  }
  return context;
}
