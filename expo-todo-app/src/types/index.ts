/**
 * Core domain models, filter types, and React Navigation parameter lists.
 */

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export interface Category {
  id: string;
  name: string;
  color: string;
  isDefault?: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId: string | null;
  dueDate?: string; // ISO calendar date string YYYY-MM-DD
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedTodoData {
  tasks: Task[];
  categories: Category[];
}

export interface TodoState {
  tasks: Task[];
  categories: Category[];
  selectedCategoryId: string | null; // null means "All Categories"
  statusFilter: TaskStatusFilter;
  isLoading: boolean;
  error: string | null;
}

/**
 * Stack routes nested inside the Tasks bottom tab.
 */
export type TasksStackParamList = {
  TaskList: { categoryId?: string } | undefined;
  AddEditTask: { taskId?: string; categoryId?: string } | undefined;
  TaskDetails: { taskId: string };
  NotFound: { attemptedRoute?: string } | undefined;
};

/**
 * Root bottom tab navigator routes.
 */
export type RootTabParamList = {
  TasksTab: undefined;
  CategoriesTab: undefined;
  SettingsTab: undefined;
  NotFound: { attemptedRoute?: string } | undefined;
};
