import { THEME_OPTIONS, ThemeId } from '../types/theme';

interface ThemeSelectorProps {
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
}

export function ThemeSelector({ theme, onChangeTheme }: ThemeSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-1 p-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)]"
    >
      {THEME_OPTIONS.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChangeTheme(opt.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full border shrink-0"
              style={{
                backgroundColor: opt.swatchBg,
                borderColor: opt.swatchBorder,
              }}
            />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
