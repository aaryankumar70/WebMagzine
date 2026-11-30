import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type { DesignCategory, DesignEntry } from '../types/design';

interface IndexDrawerProps {
  open: boolean;
  designs: DesignEntry[];
  onClose: () => void;
  onSelect: (slug: string) => void;
}

const CATEGORIES: Array<'All' | DesignCategory> = [
  'All',
  'Shaders & WebGL',
  '3D & Spatial',
  'Physics & Cursor',
  'Scroll & Masks',
];

export function IndexDrawer({ open, designs, onClose, onSelect }: IndexDrawerProps) {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<'All' | DesignCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return designs.filter((item) => {
      const catMatch = activeCat === 'All' || item.category === activeCat;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.inspiration.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [designs, query, activeCat]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-[#f4f3ef] text-[#111111] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-[0.2em] text-neutral-500">
              Archive Directory
            </p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight">
              WebMagazine Index ({designs.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close archive index"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 transition hover:bg-black hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-black/10 px-6 py-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search effects, tags, or reference studios..."
              className="w-full rounded-xl border border-black/15 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-black"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeCat === cat
                    ? 'bg-[#111111] text-[#f4f3ef]'
                    : 'border border-black/15 bg-white text-neutral-700 hover:border-black/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="divide-y divide-black/10">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelect(item.id);
                }}
                className="group flex w-full items-center justify-between gap-4 py-4 text-left transition hover:px-2"
              >
                <div className="flex items-start gap-4">
                  <span
                    className="mt-0.5 inline-flex h-7 w-9 shrink-0 items-center justify-center rounded-md font-mono-code text-xs font-semibold"
                    style={{ backgroundColor: item.cardBg, color: item.cardInk }}
                  >
                    {item.issueNumber}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold tracking-tight group-hover:underline">
                        {item.title}
                      </span>
                      <span className="font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
                        · {item.inspiration}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-neutral-600">{item.subtitle}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-black/10 bg-white/80 px-2 py-0.5 font-mono-code text-[10px] text-neutral-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black" />
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="py-12 text-center text-sm text-neutral-500">
                No matching UI effects found.
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
