import React, { useRef, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import type { Category, Task } from '../../context/TodoContext';

export interface TaskItemProps {
  task: Task;
  category?: Category;
  onToggle: (taskId: string) => void;
  onPress: (taskId: string) => void;
  onRequestDelete: (task: Task) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  category,
  onToggle,
  onPress,
  onRequestDelete,
}) => {
  const [offsetX, setOffsetX] = useState(0);
  const startXRef = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not hijack button clicks
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    startXRef.current = e.clientX - offsetX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    const clamped = Math.max(-84, Math.min(0, delta));
    setOffsetX(clamped);
  };

  const handlePointerEnd = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    setOffsetX((prev) => (prev < -42 ? -84 : 0));
  };

  const metadataParts = [
    category ? category.name : 'Uncategorized',
    task.dueDate ? `Due ${task.dueDate}` : null,
    task.completed ? 'Completed' : 'Active',
  ].filter(Boolean);

  return (
    <div className="relative mb-2.5 overflow-hidden rounded-xl border border-slate-200 bg-rose-600">
      {/* Revealed Swipe Action */}
      <button
        type="button"
        onClick={() => {
          setOffsetX(0);
          onRequestDelete(task);
        }}
        aria-label={`Swipe delete ${task.title}`}
        className="absolute inset-y-0 right-0 flex w-[84px] flex-col items-center justify-center gap-0.5 text-white hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
      >
        <Trash2 className="h-4 w-4" />
        <span className="text-[11px] font-semibold">Delete</span>
      </button>

      {/* Foreground Row */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{ transform: `translateX(${offsetX}px)` }}
        className="relative flex min-h-[68px] touch-pan-y items-center bg-white px-2 py-2 transition-transform duration-150 ease-out"
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
          onClick={() => onToggle(task.id)}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${
              task.completed
                ? 'border-indigo-700 bg-indigo-700 text-white'
                : 'border-slate-300 bg-white hover:border-slate-400'
            }`}
          >
            {task.completed && <Check className="h-4 w-4 stroke-[2.5]" />}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (offsetX !== 0) {
              setOffsetX(0);
              return;
            }
            onPress(task.id);
          }}
          className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center px-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <span
            className={`truncate text-sm font-semibold ${
              task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
            }`}
          >
            {task.title}
          </span>
          <span className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
            {metadataParts.join(' · ')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onRequestDelete(task)}
          aria-label={`Delete ${task.title}`}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
