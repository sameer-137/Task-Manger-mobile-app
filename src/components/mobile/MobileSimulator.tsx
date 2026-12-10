import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckSquare,
  Compass,
  Folder,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
} from 'lucide-react';
import { useTodo, type Category, type Task, type TaskStatusFilter } from '../../context/TodoContext';
import {
  CATEGORY_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validateCategoryName,
  validateDueDate,
  validateTaskDescription,
  validateTaskForm,
  validateTaskTitle,
} from '../../utils/validators';
import { CategoryChip } from './CategoryChip';
import { ConfirmDialog } from './ConfirmDialog';
import { FormInput } from './FormInput';
import { TaskItem } from './TaskItem';

type ActiveTab = 'TasksTab' | 'CategoriesTab' | 'SettingsTab' | 'NotFound';

type TasksStackRoute =
  | { name: 'TaskList'; params?: { categoryId?: string } }
  | { name: 'AddEditTask'; params?: { taskId?: string; categoryId?: string } }
  | { name: 'TaskDetails'; params: { taskId?: string } }
  | { name: 'NotFound'; params?: { attemptedRoute?: string } };

export interface MobileSimulatorProps {
  createTaskSignal?: number;
  onOpenWorkbenchSection?: (section: 'code' | 'tests' | 'guide') => void;
}

const STATUS_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export const MobileSimulator: React.FC<MobileSimulatorProps> = ({
  createTaskSignal = 0,
  onOpenWorkbenchSection,
}) => {
  const {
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
  } = useTodo();

  const [activeTab, setActiveTab] = useState<ActiveTab>('TasksTab');
  const [tasksStack, setTasksStack] = useState<TasksStackRoute[]>([
    { name: 'TaskList' },
  ]);
  const [notFoundAttemptedRoute, setNotFoundAttemptedRoute] = useState<string | undefined>();

  // Confirmation modal state
  const [pendingDeleteTask, setPendingDeleteTask] = useState<Task | null>(null);
  const [pendingDeleteCategory, setPendingDeleteCategory] = useState<Category | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Triggered when user clicks primary "New Task" CTA in desktop header
  useEffect(() => {
    if (createTaskSignal === 0) return;
    setActiveTab('TasksTab');
    setTasksStack([
      { name: 'TaskList' },
      {
        name: 'AddEditTask',
        params: { categoryId: state.selectedCategoryId ?? undefined },
      },
    ]);
  }, [createTaskSignal, state.selectedCategoryId]);

  const currentStackRoute = tasksStack[tasksStack.length - 1];

  const pushTasksRoute = (route: TasksStackRoute) => {
    setTasksStack((prev) => [...prev, route]);
  };

  const popTasksRoute = () => {
    setTasksStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const resetToTaskList = () => {
    setActiveTab('TasksTab');
    setTasksStack([{ name: 'TaskList' }]);
  };

  const categoryMap = useMemo(
    () => new Map(state.categories.map((cat) => [cat.id, cat])),
    [state.categories]
  );

  const taskCountsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const task of state.tasks) {
      if (task.categoryId) {
        counts.set(task.categoryId, (counts.get(task.categoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, [state.tasks]);

  // Determine mobile top bar title & back button visibility
  const headerInfo = useMemo(() => {
    if (activeTab === 'CategoriesTab') {
      return { title: 'Categories', showBack: false };
    }
    if (activeTab === 'SettingsTab') {
      return { title: 'Settings', showBack: false };
    }
    if (activeTab === 'NotFound') {
      return { title: 'Not Found', showBack: true };
    }
    switch (currentStackRoute.name) {
      case 'TaskList':
        return { title: 'Tasks', showBack: false };
      case 'AddEditTask':
        return {
          title: currentStackRoute.params?.taskId ? 'Edit Task' : 'New Task',
          showBack: true,
        };
      case 'TaskDetails':
        return { title: 'Task Details', showBack: true };
      case 'NotFound':
        return { title: 'Not Found', showBack: true };
    }
  }, [activeTab, currentStackRoute]);

  const routeIndicator = useMemo(() => {
    if (activeTab === 'TasksTab') {
      const r = currentStackRoute;
      if (r.name === 'TaskDetails') {
        return `TasksTab > TaskDetails (${r.params.taskId ?? 'missing'})`;
      }
      if (r.name === 'AddEditTask') {
        return `TasksTab > AddEditTask (${r.params?.taskId ? `taskId=${r.params.taskId}` : 'new'})`;
      }
      if (r.name === 'NotFound') {
        return 'TasksTab > NotFound (*)';
      }
      return 'TasksTab > TaskList';
    }
    if (activeTab === 'NotFound') return 'Root > NotFound (*)';
    return activeTab;
  }, [activeTab, currentStackRoute]);

  return (
    <div className="relative flex h-[740px] w-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 shadow-sm">
      {/* Compact Sticky App Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3">
        <div className="flex min-w-[44px] items-center">
          {headerInfo.showBack && (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'NotFound') {
                  resetToTaskList();
                } else {
                  popTasksRoute();
                }
              }}
              aria-label="Go back"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 text-center">
          <h2 className="truncate text-base font-bold text-slate-900">
            {headerInfo.title}
          </h2>
          <p className="truncate font-mono text-[10px] text-slate-400">
            {routeIndicator}
          </p>
        </div>

        <div className="flex min-w-[44px] items-center justify-end">
          {activeTab === 'TasksTab' && currentStackRoute.name === 'TaskList' && (
            <button
              type="button"
              onClick={() =>
                pushTasksRoute({
                  name: 'AddEditTask',
                  params: { categoryId: state.selectedCategoryId ?? undefined },
                })
              }
              aria-label="Add new task"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <Plus className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Screen Content Area */}
      <div className="relative flex-1 overflow-y-auto">
        {activeTab === 'TasksTab' && currentStackRoute.name === 'TaskList' && (
          <TaskListView
            state={state}
            filteredTasks={filteredTasks}
            categoryMap={categoryMap}
            taskCountsByCategory={taskCountsByCategory}
            onToggleTask={toggleTask}
            onOpenTask={(taskId) =>
              pushTasksRoute({ name: 'TaskDetails', params: { taskId } })
            }
            onRequestDeleteTask={setPendingDeleteTask}
            onSelectCategory={setCategoryFilter}
            onSelectStatus={setStatusFilter}
            onAddNewTask={() =>
              pushTasksRoute({
                name: 'AddEditTask',
                params: { categoryId: state.selectedCategoryId ?? undefined },
              })
            }
            onRetry={() => reloadData(350)}
            onDismissError={clearError}
          />
        )}

        {activeTab === 'TasksTab' && currentStackRoute.name === 'AddEditTask' && (
          <AddEditTaskView
            key={currentStackRoute.params?.taskId ?? 'new-task'}
            taskId={currentStackRoute.params?.taskId}
            routeCategoryId={currentStackRoute.params?.categoryId}
            tasks={state.tasks}
            categories={state.categories}
            onSaveNew={(input) => {
              addTask(input);
              popTasksRoute();
            }}
            onSaveEdit={(input) => {
              updateTask(input);
              popTasksRoute();
            }}
            onCancel={popTasksRoute}
            onReturnToList={resetToTaskList}
          />
        )}

        {activeTab === 'TasksTab' && currentStackRoute.name === 'TaskDetails' && (
          <TaskDetailsView
            taskId={currentStackRoute.params.taskId}
            tasks={state.tasks}
            categories={state.categories}
            onToggle={toggleTask}
            onEdit={(taskId) =>
              pushTasksRoute({ name: 'AddEditTask', params: { taskId } })
            }
            onRequestDelete={setPendingDeleteTask}
            onReturnToList={resetToTaskList}
          />
        )}

        {activeTab === 'CategoriesTab' && (
          <CategoriesView
            categories={state.categories}
            taskCounts={taskCountsByCategory}
            onAddCategory={addCategory}
            onRenameCategory={renameCategory}
            onRequestDeleteCategory={setPendingDeleteCategory}
            onFilterByCategory={(catId) => {
              setCategoryFilter(catId);
              resetToTaskList();
            }}
          />
        )}

        {activeTab === 'SettingsTab' && (
          <SettingsView
            tasks={state.tasks}
            categoriesCount={state.categories.length}
            onReloadDelay={() => {
              reloadData(700);
              resetToTaskList();
            }}
            onSimulateError={() => {
              simulateErrorState();
              resetToTaskList();
            }}
            onTestInvalidTaskRoute={() => {
              setActiveTab('TasksTab');
              setTasksStack([
                { name: 'TaskList' },
                { name: 'TaskDetails', params: { taskId: 'missing-id-999' } },
              ]);
            }}
            onTestNotFoundRoute={() => {
              setNotFoundAttemptedRoute('taskflow://unknown/deep-link');
              setActiveTab('NotFound');
            }}
            onRestoreDemo={restoreDemoData}
            onRequestReset={() => setConfirmResetOpen(true)}
            onOpenWorkbenchSection={onOpenWorkbenchSection}
          />
        )}

        {(activeTab === 'NotFound' ||
          (activeTab === 'TasksTab' && currentStackRoute.name === 'NotFound')) && (
          <NotFoundView
            attemptedRoute={notFoundAttemptedRoute}
            onReturnHome={resetToTaskList}
          />
        )}
      </div>

      {/* Bottom Tab Navigator */}
      <nav
        aria-label="Mobile bottom tabs"
        className="grid h-16 shrink-0 grid-cols-3 border-t border-slate-200 bg-white"
      >
        <button
          type="button"
          onClick={() => setActiveTab('TasksTab')}
          aria-current={activeTab === 'TasksTab' ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
            activeTab === 'TasksTab'
              ? 'text-indigo-700'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckSquare className="h-5 w-5" />
          <span>Tasks</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('CategoriesTab')}
          aria-current={activeTab === 'CategoriesTab' ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
            activeTab === 'CategoriesTab'
              ? 'text-indigo-700'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Folder className="h-5 w-5" />
          <span>Categories</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('SettingsTab')}
          aria-current={activeTab === 'SettingsTab' ? 'page' : undefined}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
            activeTab === 'SettingsTab'
              ? 'text-indigo-700'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </button>
      </nav>

      {/* Confirmation Modals */}
      <ConfirmDialog
        open={Boolean(pendingDeleteTask)}
        title="Delete Task"
        message={
          pendingDeleteTask
            ? `Are you sure you want to delete "${pendingDeleteTask.title}"?`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDeleteTask(null)}
        onConfirm={() => {
          if (pendingDeleteTask) {
            deleteTask(pendingDeleteTask.id);
            if (
              activeTab === 'TasksTab' &&
              currentStackRoute.name === 'TaskDetails' &&
              currentStackRoute.params.taskId === pendingDeleteTask.id
            ) {
              resetToTaskList();
            }
          }
          setPendingDeleteTask(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteCategory)}
        title="Delete Category"
        message={
          pendingDeleteCategory
            ? (() => {
                const count = taskCountsByCategory.get(pendingDeleteCategory.id) ?? 0;
                return count > 0
                  ? `Delete "${pendingDeleteCategory.name}"? ${count} task(s) will become Uncategorized.`
                  : `Delete "${pendingDeleteCategory.name}"?`;
              })()
            : ''
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDeleteCategory(null)}
        onConfirm={() => {
          if (pendingDeleteCategory) {
            deleteCategory(pendingDeleteCategory.id);
          }
          setPendingDeleteCategory(null);
        }}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All Data"
        message="This will clear all tasks and restore default categories (Personal, Work, Shopping)."
        confirmLabel="Reset"
        destructive
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetAllData();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
};

/* ---------------- Sub-Screens inside Simulator ---------------- */

interface TaskListViewProps {
  state: ReturnType<typeof useTodo>['state'];
  filteredTasks: Task[];
  categoryMap: Map<string, Category>;
  taskCountsByCategory: Map<string, number>;
  onToggleTask: (id: string) => void;
  onOpenTask: (id: string) => void;
  onRequestDeleteTask: (task: Task) => void;
  onSelectCategory: (id: string | null) => void;
  onSelectStatus: (status: TaskStatusFilter) => void;
  onAddNewTask: () => void;
  onRetry: () => void;
  onDismissError: () => void;
}

const TaskListView: React.FC<TaskListViewProps> = ({
  state,
  filteredTasks,
  categoryMap,
  taskCountsByCategory,
  onToggleTask,
  onOpenTask,
  onRequestDeleteTask,
  onSelectCategory,
  onSelectStatus,
  onAddNewTask,
  onRetry,
  onDismissError,
}) => {
  if (state.isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-700" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Loading saved tasks...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col pb-20">
      {state.error && (
        <div
          role="alert"
          className="mx-4 mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3"
        >
          <p className="text-xs font-medium text-rose-900">{state.error}</p>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[36px] text-xs font-bold text-rose-700 underline underline-offset-2"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onDismissError}
              className="min-h-[36px] text-xs font-medium text-slate-600"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex gap-2 overflow-x-auto pb-2.5">
          <CategoryChip
            label="All"
            selected={state.selectedCategoryId === null}
            onPress={() => onSelectCategory(null)}
            count={state.tasks.length}
          />
          {state.categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={cat.name}
              color={cat.color}
              selected={state.selectedCategoryId === cat.id}
              onPress={() => onSelectCategory(cat.id)}
              count={taskCountsByCategory.get(cat.id) ?? 0}
            />
          ))}
        </div>

        <div
          role="tablist"
          aria-label="Filter tasks by status"
          className="grid grid-cols-3 rounded-lg bg-slate-100 p-1"
        >
          {STATUS_OPTIONS.map((option) => {
            const active = state.statusFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectStatus(option.value)}
                className={`min-h-[38px] rounded-md text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* List or Empty State */}
      <div className="flex-1 p-4">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
            <CheckSquare className="h-9 w-9 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-slate-900">
              {state.tasks.length === 0
                ? 'No tasks yet'
                : 'No tasks match your filters'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {state.tasks.length === 0
                ? 'Tap New Task below to create your first item.'
                : 'Reset category or status filters to see other tasks.'}
            </p>
            {state.tasks.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory(null);
                  onSelectStatus('all');
                }}
                className="mt-4 min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div>
            <p className="mb-2.5 text-xs font-medium text-slate-500">
              Tip: Swipe any task row left or tap the trash icon to delete.
            </p>
            {filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                category={
                  task.categoryId ? categoryMap.get(task.categoryId) : undefined
                }
                onToggle={onToggleTask}
                onPress={onOpenTask}
                onRequestDelete={onRequestDeleteTask}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Primary Action */}
      <div className="sticky bottom-3 mx-4 mt-auto">
        <button
          type="button"
          onClick={onAddNewTask}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white shadow-md shadow-indigo-900/15 transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <Plus className="h-4 w-4" />
          <span>New Task</span>
        </button>
      </div>
    </div>
  );
};

interface AddEditTaskViewProps {
  taskId?: string;
  routeCategoryId?: string;
  tasks: Task[];
  categories: Category[];
  onSaveNew: (input: {
    title: string;
    description?: string;
    categoryId: string | null;
    dueDate?: string;
  }) => void;
  onSaveEdit: (input: {
    id: string;
    title: string;
    description?: string;
    categoryId: string | null;
    dueDate?: string;
    completed: boolean;
  }) => void;
  onCancel: () => void;
  onReturnToList: () => void;
}

const AddEditTaskView: React.FC<AddEditTaskViewProps> = ({
  taskId,
  routeCategoryId,
  tasks,
  categories,
  onSaveNew,
  onSaveEdit,
  onCancel,
  onReturnToList,
}) => {
  const existingTask = useMemo(
    () => (taskId ? tasks.find((t) => t.id === taskId) : undefined),
    [taskId, tasks]
  );

  const isInvalidTaskParam = Boolean(taskId && !existingTask);

  const initialCategoryId = useMemo(() => {
    if (existingTask) return existingTask.categoryId;
    if (routeCategoryId && categories.some((c) => c.id === routeCategoryId)) {
      return routeCategoryId;
    }
    return categories[0]?.id ?? null;
  }, [existingTask, routeCategoryId, categories]);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(
    existingTask?.description ?? ''
  );
  const [dueDate, setDueDate] = useState(existingTask?.dueDate ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(initialCategoryId);
  const [touched, setTouched] = useState({
    title: false,
    description: false,
    dueDate: false,
  });

  const validation = useMemo(
    () => validateTaskForm({ title, description, dueDate }),
    [title, description, dueDate]
  );

  if (isInvalidTaskParam) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="h-10 w-10 text-slate-400" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Task Not Found</h3>
        <p className="mt-1 text-xs text-slate-500">
          The task you tried to edit no longer exists.
        </p>
        <button
          type="button"
          onClick={onReturnToList}
          className="mt-5 min-h-[44px] rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Tasks
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, description: true, dueDate: true });
    const check = validateTaskForm({ title, description, dueDate });
    if (!check.isValid) return;

    if (existingTask) {
      onSaveEdit({
        id: existingTask.id,
        title,
        description,
        categoryId,
        dueDate,
        completed: existingTask.completed,
      });
    } else {
      onSaveNew({
        title,
        description,
        categoryId,
        dueDate,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <FormInput
        label="Title"
        required
        value={title}
        onChange={setTitle}
        onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
        placeholder="e.g., Review architecture proposal"
        characterCount={{ current: title.trim().length, max: TITLE_MAX_LENGTH }}
        error={touched.title ? validateTaskTitle(title).error : null}
        helperText="3 to 60 characters."
      />

      <FormInput
        label="Description"
        multiline
        value={description}
        onChange={setDescription}
        onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
        placeholder="Optional notes, checklists, or context..."
        characterCount={{
          current: description.trim().length,
          max: DESCRIPTION_MAX_LENGTH,
        }}
        error={
          touched.description ? validateTaskDescription(description).error : null
        }
        helperText="Optional. Up to 250 characters."
      />

      <FormInput
        label="Due Date"
        value={dueDate}
        onChange={setDueDate}
        onBlur={() => setTouched((prev) => ({ ...prev, dueDate: true }))}
        placeholder="YYYY-MM-DD"
        error={touched.dueDate ? validateDueDate(dueDate).error : null}
        helperText="Optional. YYYY-MM-DD format (cannot be in the past)."
      />

      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold text-slate-900">Category</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <CategoryChip
            label="None"
            color="#64748B"
            selected={categoryId === null}
            onPress={() => setCategoryId(null)}
          />
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={cat.name}
              color={cat.color}
              selected={categoryId === cat.id}
              onPress={() => setCategoryId(cat.id)}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!validation.isValid}
          className="min-h-[48px] flex-[2] rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white transition-opacity hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-70"
        >
          {existingTask ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </form>
  );
};

interface TaskDetailsViewProps {
  taskId?: string;
  tasks: Task[];
  categories: Category[];
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onRequestDelete: (task: Task) => void;
  onReturnToList: () => void;
}

const TaskDetailsView: React.FC<TaskDetailsViewProps> = ({
  taskId,
  tasks,
  categories,
  onToggle,
  onEdit,
  onRequestDelete,
  onReturnToList,
}) => {
  const task = useMemo(
    () => (taskId ? tasks.find((t) => t.id === taskId) : undefined),
    [taskId, tasks]
  );

  const category = useMemo(
    () =>
      task?.categoryId
        ? categories.find((c) => c.id === task.categoryId)
        : undefined,
    [task, categories]
  );

  if (!task) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="h-11 w-11 text-slate-400" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">
          Task Unavailable
        </h3>
        <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-slate-500">
          Route parameter <code className="font-mono">taskId</code> (
          {taskId ?? 'missing'}) does not match any saved task. Handled
          gracefully without crashing.
        </p>
        <button
          type="button"
          onClick={onReturnToList}
          className="mt-5 min-h-[48px] rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white"
        >
          Back to Tasks
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-medium text-slate-500 tabular-nums">
          {category ? category.name : 'Uncategorized'} ·{' '}
          {task.completed ? 'Completed' : 'Active'}
          {task.dueDate ? ` · Due ${task.dueDate}` : ''}
        </p>

        <h3
          className={`mt-2 text-xl font-bold leading-snug ${
            task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
          }`}
        >
          {task.title}
        </h3>

        <div className="my-4 h-px bg-slate-100" />

        <p className="text-xs font-bold text-slate-500">Description</p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
          {task.description && task.description.trim().length > 0
            ? task.description
            : 'No description provided.'}
        </p>

        <div className="my-4 h-px bg-slate-100" />

        <p className="text-xs text-slate-400 tabular-nums">
          Created {new Date(task.createdAt).toLocaleDateString()} · Updated{' '}
          {new Date(task.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{task.completed ? 'Mark as Active' : 'Mark as Completed'}</span>
        </button>

        <button
          type="button"
          onClick={() => onEdit(task.id)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          <Pencil className="h-4 w-4" />
          <span>Edit Task</span>
        </button>

        <button
          type="button"
          onClick={() => onRequestDelete(task)}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete Task</span>
        </button>
      </div>
    </div>
  );
};

interface CategoriesViewProps {
  categories: Category[];
  taskCounts: Map<string, number>;
  onAddCategory: (name: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onRequestDeleteCategory: (cat: Category) => void;
  onFilterByCategory: (catId: string) => void;
}

const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  taskCounts,
  onAddCategory,
  onRenameCategory,
  onRequestDeleteCategory,
  onFilterByCategory,
}) => {
  const [newName, setNewName] = useState('');
  const [newTouched, setNewTouched] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editTouched, setEditTouched] = useState(false);

  const newValidation = useMemo(
    () => validateCategoryName(newName, categories),
    [newName, categories]
  );

  const editValidation = useMemo(
    () =>
      editingId
        ? validateCategoryName(editingName, categories, editingId)
        : { isValid: false, error: null },
    [editingId, editingName, categories]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setNewTouched(true);
    const check = validateCategoryName(newName, categories);
    if (!check.isValid) return;
    onAddCategory(newName);
    setNewName('');
    setNewTouched(false);
  };

  const handleSaveRename = (id: string) => {
    setEditTouched(true);
    const check = validateCategoryName(editingName, categories, id);
    if (!check.isValid) return;
    onRenameCategory(id, editingName);
    setEditingId(null);
    setEditingName('');
    setEditTouched(false);
  };

  return (
    <div>
      <form
        onSubmit={handleCreate}
        className="border-b border-slate-200 bg-white p-4"
      >
        <FormInput
          label="New Category"
          required
          value={newName}
          onChange={setNewName}
          onBlur={() => setNewTouched(true)}
          placeholder="e.g., Fitness"
          characterCount={{
            current: newName.trim().length,
            max: CATEGORY_MAX_LENGTH,
          }}
          error={newTouched ? newValidation.error : null}
          helperText="Unique name (case-insensitive), max 20 chars."
        />
        <button
          type="submit"
          disabled={!newValidation.isValid}
          className="min-h-[46px] w-full rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white transition-opacity hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:opacity-70"
        >
          Add Category
        </button>
      </form>

      <div className="space-y-2.5 p-4">
        {categories.map((cat) => {
          const isEditing = editingId === cat.id;
          const count = taskCounts.get(cat.id) ?? 0;

          return (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5"
            >
              {isEditing ? (
                <div>
                  <FormInput
                    label="Rename Category"
                    required
                    value={editingName}
                    onChange={setEditingName}
                    onBlur={() => setEditTouched(true)}
                    characterCount={{
                      current: editingName.trim().length,
                      max: CATEGORY_MAX_LENGTH,
                    }}
                    error={editTouched ? editValidation.error : null}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="min-h-[44px] flex-1 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!editValidation.isValid}
                      onClick={() => handleSaveRename(cat.id)}
                      className="min-h-[44px] flex-1 rounded-xl bg-indigo-700 text-xs font-bold text-white disabled:bg-slate-400"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => onFilterByCategory(cat.id)}
                    className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {cat.name}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {count} {count === 1 ? 'task' : 'tasks'}
                        {cat.isDefault ? ' · Default' : ''}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-label={`Rename ${cat.name}`}
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditingName(cat.name);
                      setEditTouched(false);
                    }}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => onRequestDeleteCategory(cat)}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface SettingsViewProps {
  tasks: Task[];
  categoriesCount: number;
  onReloadDelay: () => void;
  onSimulateError: () => void;
  onTestInvalidTaskRoute: () => void;
  onTestNotFoundRoute: () => void;
  onRestoreDemo: () => void;
  onRequestReset: () => void;
  onOpenWorkbenchSection?: (section: 'code' | 'tests' | 'guide') => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({
  tasks,
  categoriesCount,
  onReloadDelay,
  onSimulateError,
  onTestInvalidTaskRoute,
  onTestNotFoundRoute,
  onRestoreDemo,
  onRequestReset,
  onOpenWorkbenchSection,
}) => {
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = tasks.length - completedCount;

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-slate-900">Workspace Summary</h3>
        <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {activeCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
              Active
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {completedCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
              Completed
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xl font-bold text-slate-900 tabular-nums">
              {categoriesCount}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
              Categories
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-900">
          State & Navigation Diagnostics
        </h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={onReloadDelay}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <span>Test Loading State (700ms)</span>
          </button>
          <button
            type="button"
            onClick={onSimulateError}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <span>Test Storage Error & Retry State</span>
          </button>
          <button
            type="button"
            onClick={onTestInvalidTaskRoute}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <span>Test Invalid taskId Param Handling</span>
          </button>
          <button
            type="button"
            onClick={onTestNotFoundRoute}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <span>Test Unknown Route (404 Fallback)</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-slate-900">Storage</h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={onRestoreDemo}
            className="flex min-h-[44px] w-full items-center rounded-xl border border-slate-200 px-3.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Restore Sample Tasks
          </button>
          <button
            type="button"
            onClick={onRequestReset}
            className="flex min-h-[44px] w-full items-center rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-left text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Clear All Tasks (Test Empty State)
          </button>
        </div>
      </div>

      {onOpenWorkbenchSection && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
          <h3 className="mb-3 text-sm font-bold text-slate-900">
            Expo Deliverables
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onOpenWorkbenchSection('code')}
              className="min-h-[44px] rounded-xl border border-slate-200 px-2 text-xs font-semibold text-slate-800"
            >
              Codebase
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkbenchSection('tests')}
              className="min-h-[44px] rounded-xl border border-slate-200 px-2 text-xs font-semibold text-slate-800"
            >
              Unit Tests
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkbenchSection('guide')}
              className="min-h-[44px] rounded-xl border border-slate-200 px-2 text-xs font-semibold text-slate-800"
            >
              Setup Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface NotFoundViewProps {
  attemptedRoute?: string;
  onReturnHome: () => void;
}

const NotFoundView: React.FC<NotFoundViewProps> = ({
  attemptedRoute,
  onReturnHome,
}) => {
  return (
    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
      <Compass className="h-12 w-12 text-indigo-700" />
      <p className="mt-3 text-3xl font-bold text-slate-900 tabular-nums">404</p>
      <h3 className="mt-1 text-lg font-bold text-slate-900">Screen Not Found</h3>
      <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-slate-500">
        {attemptedRoute
          ? `The requested route "${attemptedRoute}" does not exist.`
          : 'The requested screen or deep link could not be matched.'}
      </p>
      <button
        type="button"
        onClick={onReturnHome}
        className="mt-6 min-h-[48px] rounded-xl bg-indigo-700 px-6 text-sm font-bold text-white hover:bg-indigo-800"
      >
        Return to Tasks
      </button>
    </div>
  );
};
