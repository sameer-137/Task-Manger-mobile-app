import React, { useState } from 'react';
import { Check, Copy, Smartphone, Terminal } from 'lucide-react';

const SETUP_COMMANDS = `npx create-expo-app@latest expo-todo-app --template blank-typescript
cd expo-todo-app

# Install React Navigation, AsyncStorage, Gesture Handler & Safe Area
npx expo install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack \\
  react-native-screens react-native-safe-area-context react-native-gesture-handler \\
  @react-native-async-storage/async-storage @expo/vector-icons

# Install Jest testing dependencies
npm install -D jest jest-expo @types/jest

# Run unit tests & typecheck
npm test
npm run typecheck`;

const FOLDER_TREE = `expo-todo-app/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
└── src/
    ├── components/
    │   ├── CategoryChip.tsx
    │   ├── FormInput.tsx
    │   └── TaskItem.tsx
    ├── context/
    │   └── TodoContext.tsx
    ├── navigation/
    │   ├── AppNavigator.tsx
    │   └── TasksStackNavigator.tsx
    ├── screens/
    │   ├── AddEditTaskScreen.tsx
    │   ├── CategoriesScreen.tsx
    │   ├── NotFoundScreen.tsx
    │   ├── SettingsScreen.tsx
    │   ├── TaskDetailsScreen.tsx
    │   └── TaskListScreen.tsx
    ├── types/
    │   └── index.ts
    └── utils/
        ├── storage.ts
        ├── validators.ts
        └── validators.test.ts`;

export const SetupGuide: React.FC = () => {
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(id);
      window.setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="h-[740px] space-y-6 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6">
      <section>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-indigo-700" />
            <h3 className="text-base font-bold text-slate-900">
              1. Project Setup Commands
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void copyText('setup', SETUP_COMMANDS)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copiedBlock === 'setup' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
          <code>{SETUP_COMMANDS}</code>
        </pre>
      </section>

      <section>
        <h3 className="text-base font-bold text-slate-900">
          2. Folder Structure
        </h3>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
          <code>{FOLDER_TREE}</code>
        </pre>
      </section>

      <section>
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-indigo-700" />
          <h3 className="text-base font-bold text-slate-900">
            3. Running on Emulator or Physical Device
          </h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <h4 className="text-sm font-bold text-slate-900">
              iOS Simulator & Android Emulator
            </h4>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
              <li>
                Run <code className="font-mono text-slate-900">npx expo start</code> in
                the project directory.
              </li>
              <li>
                Press <code className="font-mono text-slate-900">i</code> to
                launch iOS Simulator (macOS with Xcode) or{' '}
                <code className="font-mono text-slate-900">a</code> for Android
                Emulator (Android Studio AVD running).
              </li>
              <li>
                Test deep link fallback with{' '}
                <code className="font-mono text-slate-900">
                  npx uri-scheme open taskflow://unknown --ios
                </code>
                .
              </li>
            </ol>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <h4 className="text-sm font-bold text-slate-900">
              Physical Device (Expo Go)
            </h4>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
              <li>
                Install <strong>Expo Go</strong> from the iOS App Store or
                Google Play Store.
              </li>
              <li>
                Ensure your computer and phone are on the same Wi-Fi network (or
                start with{' '}
                <code className="font-mono text-slate-900">
                  npx expo start --tunnel
                </code>
                ).
              </li>
              <li>
                Scan the terminal QR code with your iOS Camera or the Android
                Expo Go scanner.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-base font-bold text-slate-900">
          4. Suggested Future Improvements
        </h3>
        <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
          <li className="rounded-xl border border-slate-200 p-3.5">
            <strong className="text-slate-900">
              Local & Push Notifications (expo-notifications):
            </strong>{' '}
            Schedule morning reminders on a task&apos;s due date with deep-link
            navigation directly to <code className="font-mono">TaskDetails</code>.
          </li>
          <li className="rounded-xl border border-slate-200 p-3.5">
            <strong className="text-slate-900">
              Offline-First Cloud Sync:
            </strong>{' '}
            Pair AsyncStorage with optimistic mutation queues and Firebase
            Firestore or Supabase for multi-device synchronization.
          </li>
          <li className="rounded-xl border border-slate-200 p-3.5">
            <strong className="text-slate-900">
              System Dark Mode & Custom Themes:
            </strong>{' '}
            Subscribe to <code className="font-mono">useColorScheme()</code> and
            React Navigation <code className="font-mono">DarkTheme</code> tokens
            with a manual override stored in AsyncStorage.
          </li>
          <li className="rounded-xl border border-slate-200 p-3.5">
            <strong className="text-slate-900">
              Native Date Picker & Search:
            </strong>{' '}
            Add <code className="font-mono">@react-native-community/datetimepicker</code>{' '}
            for tactile calendar selection alongside debounced title/description
            search.
          </li>
        </ul>
      </section>
    </div>
  );
};
