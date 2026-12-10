import {
  validateCategoryName,
  validateDueDate,
  validateTaskDescription,
  validateTaskForm,
  validateTaskTitle,
} from './validators';

describe('Task Input Validators', () => {
  describe('validateTaskTitle', () => {
    it('rejects empty or whitespace-only titles', () => {
      expect(validateTaskTitle('')).toEqual({
        isValid: false,
        error: 'Title is required.',
      });
      expect(validateTaskTitle('   ')).toEqual({
        isValid: false,
        error: 'Title is required.',
      });
    });

    it('rejects titles shorter than 3 trimmed characters', () => {
      expect(validateTaskTitle(' ab ')).toEqual({
        isValid: false,
        error: 'Title must be at least 3 characters.',
      });
    });

    it('accepts titles at exact boundary lengths (3 and 60 chars)', () => {
      expect(validateTaskTitle('  Buy  ')).toEqual({ isValid: true, error: null });
      expect(validateTaskTitle('a'.repeat(60))).toEqual({ isValid: true, error: null });
    });

    it('rejects titles longer than 60 trimmed characters', () => {
      expect(validateTaskTitle('a'.repeat(61))).toEqual({
        isValid: false,
        error: 'Title cannot exceed 60 characters.',
      });
    });
  });

  describe('validateTaskDescription', () => {
    it('allows empty or <= 250 char descriptions', () => {
      expect(validateTaskDescription('')).toEqual({ isValid: true, error: null });
      expect(validateTaskDescription('a'.repeat(250))).toEqual({
        isValid: true,
        error: null,
      });
    });

    it('rejects descriptions exceeding 250 characters', () => {
      expect(validateTaskDescription('a'.repeat(251))).toEqual({
        isValid: false,
        error: 'Description cannot exceed 250 characters.',
      });
    });
  });

  describe('validateCategoryName', () => {
    const existing = [
      { id: 'cat-1', name: 'Personal' },
      { id: 'cat-2', name: 'Work' },
      { id: 'cat-3', name: 'Shopping' },
    ];

    it('rejects empty category names', () => {
      expect(validateCategoryName('   ', existing)).toEqual({
        isValid: false,
        error: 'Category name is required.',
      });
    });

    it('rejects category names over 20 characters', () => {
      expect(validateCategoryName('a'.repeat(21), existing)).toEqual({
        isValid: false,
        error: 'Category name cannot exceed 20 characters.',
      });
    });

    it('enforces case-insensitive uniqueness', () => {
      expect(validateCategoryName('personal', existing)).toEqual({
        isValid: false,
        error: 'A category with this name already exists.',
      });
      expect(validateCategoryName(' WORK ', existing)).toEqual({
        isValid: false,
        error: 'A category with this name already exists.',
      });
    });

    it('allows keeping the same name when editing the same category id', () => {
      expect(validateCategoryName('Work', existing, 'cat-2')).toEqual({
        isValid: true,
        error: null,
      });
    });

    it('accepts a valid unique category name', () => {
      expect(validateCategoryName('Fitness', existing)).toEqual({
        isValid: true,
        error: null,
      });
    });
  });

  describe('validateDueDate', () => {
    const fixedToday = new Date(2026, 11, 10); // 2026-12-10

    it('allows empty optional due date', () => {
      expect(validateDueDate('', fixedToday)).toEqual({
        isValid: true,
        error: null,
      });
    });

    it('rejects malformed or impossible calendar dates', () => {
      expect(validateDueDate('12/15/2026', fixedToday).isValid).toBe(false);
      expect(validateDueDate('2026-02-30', fixedToday)).toEqual({
        isValid: false,
        error: 'Please enter a valid calendar date.',
      });
    });

    it('rejects dates in the past', () => {
      expect(validateDueDate('2026-12-09', fixedToday)).toEqual({
        isValid: false,
        error: 'Due date cannot be in the past.',
      });
    });

    it('accepts today and future dates', () => {
      expect(validateDueDate('2026-12-10', fixedToday)).toEqual({
        isValid: true,
        error: null,
      });
      expect(validateDueDate('2027-01-15', fixedToday)).toEqual({
        isValid: true,
        error: null,
      });
    });
  });

  describe('validateTaskForm', () => {
    const fixedToday = new Date(2026, 11, 10);

    it('returns combined errors when multiple fields fail', () => {
      const result = validateTaskForm(
        {
          title: 'Hi',
          description: 'd'.repeat(251),
          dueDate: '2026-12-01',
        },
        fixedToday
      );

      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBe('Title must be at least 3 characters.');
      expect(result.errors.description).toBe(
        'Description cannot exceed 250 characters.'
      );
      expect(result.errors.dueDate).toBe('Due date cannot be in the past.');
    });

    it('returns valid when all fields pass', () => {
      const result = validateTaskForm(
        {
          title: 'Review pull request',
          description: 'Check navigation edge cases and unit tests.',
          dueDate: '2026-12-15',
        },
        fixedToday
      );

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({
        title: null,
        description: null,
        dueDate: null,
      });
    });
  });
});
