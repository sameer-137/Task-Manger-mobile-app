import { Category } from '../types';

export interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

export interface TaskFormValues {
  title: string;
  description: string;
  dueDate: string;
}

export interface TaskFormErrors {
  title: string | null;
  description: string | null;
  dueDate: string | null;
}

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 60;
export const DESCRIPTION_MAX_LENGTH = 250;
export const CATEGORY_MAX_LENGTH = 20;

/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayDateString(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates a task title:
 * - Required after trimming whitespace
 * - Between 3 and 60 characters inclusive
 */
export function validateTaskTitle(title: string): ValidationResult {
  const trimmed = title.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Title is required.' };
  }

  if (trimmed.length < TITLE_MIN_LENGTH) {
    return {
      isValid: false,
      error: `Title must be at least ${TITLE_MIN_LENGTH} characters.`,
    };
  }

  if (trimmed.length > TITLE_MAX_LENGTH) {
    return {
      isValid: false,
      error: `Title cannot exceed ${TITLE_MAX_LENGTH} characters.`,
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validates an optional task description:
 * - Max 250 characters (trimmed length checked against limit)
 */
export function validateTaskDescription(description: string): ValidationResult {
  const trimmed = description.trim();

  if (trimmed.length > DESCRIPTION_MAX_LENGTH) {
    return {
      isValid: false,
      error: `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`,
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validates a category name:
 * - Required after trimming whitespace
 * - Max 20 characters
 * - Unique (case-insensitive) across existing categories, excluding currentCategoryId when editing
 */
export function validateCategoryName(
  name: string,
  existingCategories: Pick<Category, 'id' | 'name'>[],
  currentCategoryId?: string
): ValidationResult {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Category name is required.' };
  }

  if (trimmed.length > CATEGORY_MAX_LENGTH) {
    return {
      isValid: false,
      error: `Category name cannot exceed ${CATEGORY_MAX_LENGTH} characters.`,
    };
  }

  const normalized = trimmed.toLowerCase();
  const duplicate = existingCategories.some(
    (category) =>
      category.id !== currentCategoryId &&
      category.name.trim().toLowerCase() === normalized
  );

  if (duplicate) {
    return {
      isValid: false,
      error: 'A category with this name already exists.',
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validates an optional due date string in YYYY-MM-DD format:
 * - Empty string is valid (due date is optional)
 * - Must match YYYY-MM-DD and represent a real calendar date
 * - Cannot be earlier than today's local date
 */
export function validateDueDate(
  dueDate: string,
  referenceDate: Date = new Date()
): ValidationResult {
  const trimmed = dueDate.trim();

  if (trimmed.length === 0) {
    return { isValid: true, error: null };
  }

  const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
  const match = datePattern.exec(trimmed);

  if (!match) {
    return {
      isValid: false,
      error: 'Enter a valid date in YYYY-MM-DD format.',
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  // Verify real calendar date (rejects e.g. 2026-02-30 or 2026-13-01)
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return {
      isValid: false,
      error: 'Please enter a valid calendar date.',
    };
  }

  const todayStr = getTodayDateString(referenceDate);
  if (trimmed < todayStr) {
    return {
      isValid: false,
      error: 'Due date cannot be in the past.',
    };
  }

  return { isValid: true, error: null };
}

/**
 * Validates the complete task form at once and returns per-field errors and overall validity.
 */
export function validateTaskForm(
  values: TaskFormValues,
  referenceDate: Date = new Date()
): { isValid: boolean; errors: TaskFormErrors } {
  const titleResult = validateTaskTitle(values.title);
  const descriptionResult = validateTaskDescription(values.description);
  const dueDateResult = validateDueDate(values.dueDate, referenceDate);

  return {
    isValid: titleResult.isValid && descriptionResult.isValid && dueDateResult.isValid,
    errors: {
      title: titleResult.error,
      description: descriptionResult.error,
      dueDate: dueDateResult.error,
    },
  };
}
