import { FileDown } from 'lucide-react';

export type WorkspaceView = 'checklist' | 'overview';

interface HeaderProps {
  activeView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
  onGenerateWord: () => void;
  isGenerating: boolean;
}

export function Header({
  activeView,
  onChangeView,
  onGenerateWord,
  isGenerating,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-default)] transition-colors">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('checklist')}
          className="text-lg font-bold tracking-tight text-[var(--text-heading)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Audit Working Paper Pro
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary" className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onChangeView('checklist')}
            className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'checklist'
                ? 'text-[var(--text-heading)] border-[var(--accent)]'
                : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            Audit Checklist
          </button>
          <button
            type="button"
            onClick={() => onChangeView('overview')}
            className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
              activeView === 'overview'
                ? 'text-[var(--text-heading)] border-[var(--accent)]'
                : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            Report Overview
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onGenerateWord}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] bg-[var(--accent)] rounded-lg hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent)]"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isGenerating ? 'Generating…' : 'Generate Word (.docx)'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
