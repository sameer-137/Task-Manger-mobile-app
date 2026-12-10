import {
  validateCategoryName,
  validateDueDate,
  validateTaskDescription,
  validateTaskForm,
  validateTaskTitle,
} from './validators';

export interface TestCaseResult {
  id: string;
  suite: string;
  name: string;
  passed: boolean;
  details: string;
}

function assertEqual(actual: unknown, expected: unknown): { ok: boolean; msg: string } {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  return {
    ok: a === e,
    msg: a === e ? 'Matched expected output' : `Expected ${e}, received ${a}`,
  };
}

/**
 * Executes the full unit test suite against the shared validators.ts module.
 */
export function runValidatorTestSuite(): TestCaseResult[] {
  const fixedToday = new Date(2026, 11, 10); // 2026-12-10
  const existingCategories = [
    { id: 'cat-1', name: 'Personal' },
    { id: 'cat-2', name: 'Work' },
    { id: 'cat-3', name: 'Shopping' },
  ];

  const cases: {
    id: string;
    suite: string;
    name: string;
    run: () => { ok: boolean; msg: string };
  }[] = [
    {
      id: 't1',
      suite: 'validateTaskTitle',
      name: 'Rejects empty and whitespace-only titles',
      run: () =>
        assertEqual(validateTaskTitle('   '), {
          isValid: false,
          error: 'Title is required.',
        }),
    },
    {
      id: 't2',
      suite: 'validateTaskTitle',
      name: 'Rejects titles shorter than 3 trimmed characters',
      run: () =>
        assertEqual(validateTaskTitle(' ab '), {
          isValid: false,
          error: 'Title must be at least 3 characters.',
        }),
    },
    {
      id: 't3',
      suite: 'validateTaskTitle',
      name: 'Accepts boundary lengths (3 and 60 characters)',
      run: () => {
        const minOk = validateTaskTitle('  Buy  ').isValid;
        const maxOk = validateTaskTitle('a'.repeat(60)).isValid;
        return assertEqual(minOk && maxOk, true);
      },
    },
    {
      id: 't4',
      suite: 'validateTaskTitle',
      name: 'Rejects titles exceeding 60 trimmed characters',
      run: () =>
        assertEqual(validateTaskTitle('a'.repeat(61)), {
          isValid: false,
          error: 'Title cannot exceed 60 characters.',
        }),
    },
    {
      id: 't5',
      suite: 'validateTaskDescription',
      name: 'Allows empty and 250-character descriptions',
      run: () => {
        const emptyOk = validateTaskDescription('').isValid;
        const maxOk = validateTaskDescription('a'.repeat(250)).isValid;
        return assertEqual(emptyOk && maxOk, true);
      },
    },
    {
      id: 't6',
      suite: 'validateTaskDescription',
      name: 'Rejects descriptions longer than 250 characters',
      run: () =>
        assertEqual(validateTaskDescription('a'.repeat(251)), {
          isValid: false,
          error: 'Description cannot exceed 250 characters.',
        }),
    },
    {
      id: 't7',
      suite: 'validateCategoryName',
      name: 'Rejects blank category names',
      run: () =>
        assertEqual(validateCategoryName('   ', existingCategories), {
          isValid: false,
          error: 'Category name is required.',
        }),
    },
    {
      id: 't8',
      suite: 'validateCategoryName',
      name: 'Rejects category names over 20 characters',
      run: () =>
        assertEqual(validateCategoryName('a'.repeat(21), existingCategories), {
          isValid: false,
          error: 'Category name cannot exceed 20 characters.',
        }),
    },
    {
      id: 't9',
      suite: 'validateCategoryName',
      name: 'Enforces case-insensitive uniqueness',
      run: () =>
        assertEqual(validateCategoryName(' WORK ', existingCategories), {
          isValid: false,
          error: 'A category with this name already exists.',
        }),
    },
    {
      id: 't10',
      suite: 'validateCategoryName',
      name: 'Allows retaining own name when renaming category',
      run: () =>
        assertEqual(validateCategoryName('Work', existingCategories, 'cat-2'), {
          isValid: true,
          error: null,
        }),
    },
    {
      id: 't11',
      suite: 'validateDueDate',
      name: 'Rejects malformed or impossible calendar dates (2026-02-30)',
      run: () =>
        assertEqual(validateDueDate('2026-02-30', fixedToday), {
          isValid: false,
          error: 'Please enter a valid calendar date.',
        }),
    },
    {
      id: 't12',
      suite: 'validateDueDate',
      name: 'Rejects dates in the past',
      run: () =>
        assertEqual(validateDueDate('2026-12-09', fixedToday), {
          isValid: false,
          error: 'Due date cannot be in the past.',
        }),
    },
    {
      id: 't13',
      suite: 'validateDueDate',
      name: 'Accepts today and future calendar dates',
      run: () => {
        const todayOk = validateDueDate('2026-12-10', fixedToday).isValid;
        const futureOk = validateDueDate('2027-01-15', fixedToday).isValid;
        return assertEqual(todayOk && futureOk, true);
      },
    },
    {
      id: 't14',
      suite: 'validateTaskForm',
      name: 'Aggregates multi-field errors and passes valid submissions',
      run: () => {
        const invalid = validateTaskForm(
          { title: 'Hi', description: 'd'.repeat(251), dueDate: '2026-12-01' },
          fixedToday
        );
        const valid = validateTaskForm(
          {
            title: 'Review pull request',
            description: 'Check navigation edge cases and unit tests.',
            dueDate: '2026-12-15',
          },
          fixedToday
        );
        return assertEqual(invalid.isValid === false && valid.isValid === true, true);
      },
    },
  ];

  return cases.map((testCase) => {
    const res = testCase.run();
    return {
      id: testCase.id,
      suite: testCase.suite,
      name: testCase.name,
      passed: res.ok,
      details: res.msg,
    };
  });
}
