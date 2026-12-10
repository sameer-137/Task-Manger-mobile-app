import packageJson from '../../expo-todo-app/package.json?raw';
import tsconfigJson from '../../expo-todo-app/tsconfig.json?raw';
import appJson from '../../expo-todo-app/app.json?raw';
import appTsx from '../../expo-todo-app/App.tsx?raw';
import typesIndex from '../../expo-todo-app/src/types/index.ts?raw';
import validatorsTs from '../../expo-todo-app/src/utils/validators.ts?raw';
import validatorsTestTs from '../../expo-todo-app/src/utils/validators.test.ts?raw';
import storageTs from '../../expo-todo-app/src/utils/storage.ts?raw';
import todoContextTsx from '../../expo-todo-app/src/context/TodoContext.tsx?raw';
import formInputTsx from '../../expo-todo-app/src/components/FormInput.tsx?raw';
import categoryChipTsx from '../../expo-todo-app/src/components/CategoryChip.tsx?raw';
import taskItemTsx from '../../expo-todo-app/src/components/TaskItem.tsx?raw';
import appNavigatorTsx from '../../expo-todo-app/src/navigation/AppNavigator.tsx?raw';
import tasksStackNavigatorTsx from '../../expo-todo-app/src/navigation/TasksStackNavigator.tsx?raw';
import taskListScreenTsx from '../../expo-todo-app/src/screens/TaskListScreen.tsx?raw';
import addEditTaskScreenTsx from '../../expo-todo-app/src/screens/AddEditTaskScreen.tsx?raw';
import taskDetailsScreenTsx from '../../expo-todo-app/src/screens/TaskDetailsScreen.tsx?raw';
import categoriesScreenTsx from '../../expo-todo-app/src/screens/CategoriesScreen.tsx?raw';
import settingsScreenTsx from '../../expo-todo-app/src/screens/SettingsScreen.tsx?raw';
import notFoundScreenTsx from '../../expo-todo-app/src/screens/NotFoundScreen.tsx?raw';

export interface ExpoFileEntry {
  path: string;
  folder: string;
  name: string;
  language: 'tsx' | 'ts' | 'json';
  content: string;
}

export const EXPO_FILES: ExpoFileEntry[] = [
  {
    path: 'App.tsx',
    folder: 'root',
    name: 'App.tsx',
    language: 'tsx',
    content: appTsx,
  },
  {
    path: 'package.json',
    folder: 'root',
    name: 'package.json',
    language: 'json',
    content: packageJson,
  },
  {
    path: 'tsconfig.json',
    folder: 'root',
    name: 'tsconfig.json',
    language: 'json',
    content: tsconfigJson,
  },
  {
    path: 'app.json',
    folder: 'root',
    name: 'app.json',
    language: 'json',
    content: appJson,
  },
  {
    path: 'src/types/index.ts',
    folder: 'src/types',
    name: 'index.ts',
    language: 'ts',
    content: typesIndex,
  },
  {
    path: 'src/utils/validators.ts',
    folder: 'src/utils',
    name: 'validators.ts',
    language: 'ts',
    content: validatorsTs,
  },
  {
    path: 'src/utils/validators.test.ts',
    folder: 'src/utils',
    name: 'validators.test.ts',
    language: 'ts',
    content: validatorsTestTs,
  },
  {
    path: 'src/utils/storage.ts',
    folder: 'src/utils',
    name: 'storage.ts',
    language: 'ts',
    content: storageTs,
  },
  {
    path: 'src/context/TodoContext.tsx',
    folder: 'src/context',
    name: 'TodoContext.tsx',
    language: 'tsx',
    content: todoContextTsx,
  },
  {
    path: 'src/components/TaskItem.tsx',
    folder: 'src/components',
    name: 'TaskItem.tsx',
    language: 'tsx',
    content: taskItemTsx,
  },
  {
    path: 'src/components/CategoryChip.tsx',
    folder: 'src/components',
    name: 'CategoryChip.tsx',
    language: 'tsx',
    content: categoryChipTsx,
  },
  {
    path: 'src/components/FormInput.tsx',
    folder: 'src/components',
    name: 'FormInput.tsx',
    language: 'tsx',
    content: formInputTsx,
  },
  {
    path: 'src/navigation/AppNavigator.tsx',
    folder: 'src/navigation',
    name: 'AppNavigator.tsx',
    language: 'tsx',
    content: appNavigatorTsx,
  },
  {
    path: 'src/navigation/TasksStackNavigator.tsx',
    folder: 'src/navigation',
    name: 'TasksStackNavigator.tsx',
    language: 'tsx',
    content: tasksStackNavigatorTsx,
  },
  {
    path: 'src/screens/TaskListScreen.tsx',
    folder: 'src/screens',
    name: 'TaskListScreen.tsx',
    language: 'tsx',
    content: taskListScreenTsx,
  },
  {
    path: 'src/screens/AddEditTaskScreen.tsx',
    folder: 'src/screens',
    name: 'AddEditTaskScreen.tsx',
    language: 'tsx',
    content: addEditTaskScreenTsx,
  },
  {
    path: 'src/screens/TaskDetailsScreen.tsx',
    folder: 'src/screens',
    name: 'TaskDetailsScreen.tsx',
    language: 'tsx',
    content: taskDetailsScreenTsx,
  },
  {
    path: 'src/screens/CategoriesScreen.tsx',
    folder: 'src/screens',
    name: 'CategoriesScreen.tsx',
    language: 'tsx',
    content: categoriesScreenTsx,
  },
  {
    path: 'src/screens/SettingsScreen.tsx',
    folder: 'src/screens',
    name: 'SettingsScreen.tsx',
    language: 'tsx',
    content: settingsScreenTsx,
  },
  {
    path: 'src/screens/NotFoundScreen.tsx',
    folder: 'src/screens',
    name: 'NotFoundScreen.tsx',
    language: 'tsx',
    content: notFoundScreenTsx,
  },
];
