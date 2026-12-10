import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FolderOpen } from 'lucide-react';
import { EXPO_FILES, type ExpoFileEntry } from '../../data/expoFiles';

const FOLDER_ORDER = [
  'root',
  'src/screens',
  'src/components',
  'src/navigation',
  'src/context',
  'src/utils',
  'src/types',
];

export const CodeExplorer: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string>('src/utils/validators.ts');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, ExpoFileEntry[]>();
    for (const folder of FOLDER_ORDER) {
      map.set(folder, []);
    }
    for (const file of EXPO_FILES) {
      const list = map.get(file.folder) ?? [];
      list.push(file);
      map.set(file.folder, list);
    }
    return Array.from(map.entries()).filter(([, files]) => files.length > 0);
  }, []);

  const activeFile = useMemo(
    () => EXPO_FILES.find((f) => f.path === selectedPath) ?? EXPO_FILES[0],
    [selectedPath]
  );

  const lineCount = useMemo(
    () => activeFile.content.split('\n').length,
    [activeFile]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="grid h-[740px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-[240px_1fr]">
      {/* File Tree */}
      <aside className="overflow-y-auto border-b border-slate-200 bg-slate-50 p-3 md:border-b-0 md:border-r">
        <p className="mb-3 px-2 text-xs font-bold text-slate-500">
          expo-todo-app ({EXPO_FILES.length} files)
        </p>

        <div className="space-y-3">
          {grouped.map(([folder, files]) => (
            <div key={folder}>
              <div className="mb-1 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-600">
                <FolderOpen className="h-3.5 w-3.5 text-slate-400" />
                <span>{folder === 'root' ? '/' : folder}</span>
              </div>
              <div className="space-y-0.5">
                {files.map((file) => {
                  const active = file.path === activeFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex min-h-[36px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-mono text-xs transition-colors ${
                        active
                          ? 'bg-indigo-700 font-semibold text-white'
                          : 'text-slate-700 hover:bg-slate-200/70'
                      }`}
                    >
                      <FileCode2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? 'text-indigo-200' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{file.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Code Viewer */}
      <div className="flex min-w-0 flex-col overflow-hidden bg-slate-950 text-slate-100">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-semibold text-slate-100">
              {activeFile.path}
            </p>
            <p className="font-mono text-[11px] text-slate-400 tabular-nums">
              {lineCount} lines · {activeFile.language.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 hover:bg-slate-700"
          >
            {copiedPath === activeFile.path ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy File</span>
              </>
            )}
          </button>
        </div>

        <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
          <code>{activeFile.content}</code>
        </pre>
      </div>
    </div>
  );
};
