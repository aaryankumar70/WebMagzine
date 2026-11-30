import { useEffect, useState } from 'react';
import { Check, Code2, Copy, Download, Package, X } from 'lucide-react';
import type { DesignEntry, DesignSourceFile } from '../types/design';

interface CodeDrawerProps {
  open: boolean;
  design: DesignEntry;
  onClose: () => void;
}

export function CodeDrawer({ open, design, onClose }: CodeDrawerProps) {
  const [files, setFiles] = useState<DesignSourceFile[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setActiveIndex(0);
    design
      .loadSources()
      .then((loaded) => {
        if (!cancelled) {
          setFiles(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFiles([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, design]);

  if (!open) return null;

  const activeFile = files[activeIndex];
  const npmInstallCmd =
    design.dependencies.length > 0
      ? `npm install ${design.dependencies.join(' ')}`
      : null;

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-3xl flex-col bg-[#0d0e12] text-[#f3f3f6] shadow-2xl border-l border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
              <Code2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="font-mono-code text-[11px] uppercase tracking-[0.18em] text-neutral-400">
                Portable Component Source · #{design.issueNumber}
              </p>
              <h2 className="text-base font-semibold tracking-tight">{design.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close code inspector"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition hover:bg-white hover:text-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#13151b] px-6 py-3">
          <div className="flex items-center gap-2 text-xs text-neutral-300">
            <Package className="h-3.5 w-3.5 text-neutral-400" />
            <span className="font-mono-code">
              {npmInstallCmd ? npmInstallCmd : 'Zero external dependencies (React + Web APIs)'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!activeFile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/10 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Save File
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!activeFile}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        {files.length > 1 && (
          <div className="flex gap-1 overflow-x-auto border-b border-white/10 bg-[#101217] px-6 pt-2">
            {files.map((file, idx) => (
              <button
                key={file.filename}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`rounded-t-lg px-3.5 py-2 font-mono-code text-xs transition ${
                  idx === activeIndex
                    ? 'bg-[#0d0e12] text-white border-t border-x border-white/15'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {file.filename}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="flex h-40 items-center justify-center font-mono-code text-xs text-neutral-400">
              Loading module source...
            </div>
          ) : activeFile ? (
            <pre className="font-mono-code text-xs leading-relaxed text-neutral-200 whitespace-pre overflow-x-auto">
              <code>{activeFile.code}</code>
            </pre>
          ) : (
            <p className="text-sm text-neutral-400">No source files attached.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
