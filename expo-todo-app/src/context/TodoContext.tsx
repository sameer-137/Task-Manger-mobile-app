import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { Category, Task, TaskStatusFilter, TodoState } from '../types';
import {
  DEFAULT_CATEGORIES,
  loadTodoData,
  resetTodoStorage,
  saveTodoData,
} from '../utils/storage';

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
      return {
        ...state,
        categories: [...state.categories, action.payload],
      };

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
        // Unassign tasks that belonged to the deleted category so tasks are never orphaned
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
  addCategory: (name: string, color?: string) => void;
  renameCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  setCategoryFilter: (categoryId: string | null) => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  reloadData: () => Promise<void>;
  resetAllData: () => Promise<void>;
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

export const TodoProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const reloadData = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const data = await loadTodoData();
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
    } catch {
      dispatch({
        type: 'LOAD_ERROR',
        payload: 'Unable to load saved tasks from device storage.',
      });
    }
  }, []);

  useEffect(() => {
    void reloadData();
  }, [reloadData]);

  // Persist changes once initial load has completed
  useEffect(() => {
    if (state.isLoading) {
      return;
    }
    saveTodoData({
      tasks: state.tasks,
      categories: state.categories,
    }).catch(() => {
      dispatch({
        type: 'LOAD_ERROR',
        payload: 'Failed to persist changes to device storage.',
      });
    });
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
      const updatedTask: Task = {
        ...existing,
        title: input.title.trim(),
        description: input.description?.trim() || undefined,
        categoryId: input.categoryId,
        dueDate: input.dueDate?.trim() || undefined,
        completed: input.completed,
        updatedAt: new Date().toISOString(),
      };
      dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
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
    (name: string, color?: string) => {
      const nextColor =
        color ?? CATEGORY_PALETTE[state.categories.length % CATEGORY_PALETTE.length];
      const newCategory: Category = {
        id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim(),
        color: nextColor,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_CATEGORY', payload: newCategory });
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

  const resetAllData = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const resetData = await resetTodoStorage();
      dispatch({ type: 'LOAD_SUCCESS', payload: resetData });
    } catch {
      dispatch({
        type: 'LOAD_ERROR',
        payload: 'Failed to reset device storage.',
      });
    }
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
      resetAllData,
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
      resetAllData,
      clearError,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export function useTodo(): TodoContextValue {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodo must be used within a TodoProvider.');
  }
  return context;
}
