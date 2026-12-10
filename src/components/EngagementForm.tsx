import { useState } from 'react';
import { RotateCcw, FileSpreadsheet } from 'lucide-react';
import { EngagementHeader, FINANCIAL_YEARS, FinancialYear } from '../types/audit';
import { ThemeId } from '../types/theme';
import { parseTeamMembers } from '../utils/auditHelpers';
import { ThemeSelector } from './ThemeSelector';

interface EngagementFormProps {
  header: EngagementHeader;
  onChangeHeader: (next: EngagementHeader) => void;
  onLoadSample: () => void;
  onResetAll: () => void;
  hasAnyEntries: boolean;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
}

export function EngagementForm({
  header,
  onChangeHeader,
  onLoadSample,
  onResetAll,
  hasAnyEntries,
  theme,
  onChangeTheme,
}: EngagementFormProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const parsedMembers = parseTeamMembers(header.teamMembersRaw);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onResetAll();
  };

  return (
    <section
      aria-labelledby="engagement-details-heading"
      className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-5 sm:p-6 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-[var(--border-default)]">
        <div>
          <h1
            id="engagement-details-heading"
            className="text-lg font-bold text-[var(--text-heading)] tracking-tight"
          >
            Engagement Details
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Enter client details and comma-separated audit team members before completing the working paper.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <ThemeSelector theme={theme} onChangeTheme={onChangeTheme} />

          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onLoadSample();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-md hover:bg-[var(--bg-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet
              className="w-3.5 h-3.5 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <span>Load Sample Engagement</span>
          </button>

          {hasAnyEntries && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetClick}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  confirmReset
                    ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                    : 'text-[var(--text-secondary)] bg-[var(--bg-surface)] border-[var(--border-default)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{confirmReset ? 'Confirm Clear All' : 'Reset'}</span>
              </button>
              {confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Name of Auditee */}
        <div className="md:col-span-4">
          <label
            htmlFor="auditee-name"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Name of Auditee
          </label>
          <input
            id="auditee-name"
            type="text"
            value={header.auditeeName}
            onChange={(e) =>
              onChangeHeader({ ...header, auditeeName: e.target.value })
            }
            placeholder="e.g., Meridian Manufacturing Pvt. Ltd."
            className="w-full h-10 px-3 text-sm text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-md placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-colors"
          />
        </div>

        {/* Financial Year */}
        <div className="md:col-span-3">
          <label
            htmlFor="financial-year"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Financial Year
          </label>
          <select
            id="financial-year"
            value={header.financialYear}
            onChange={(e) =>
              onChangeHeader({
                ...header,
                financialYear: e.target.value as FinancialYear,
              })
            }
            className="w-full h-10 px-3 text-sm text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-md focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-colors cursor-pointer"
          >
            {FINANCIAL_YEARS.map((fy) => (
              <option key={fy} value={fy}>
                {fy}
              </option>
            ))}
          </select>
        </div>

        {/* Audit Team Members */}
        <div className="md:col-span-5">
          <label
            htmlFor="team-members"
            className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
          >
            Audit Team Members (comma separated)
          </label>
          <input
            id="team-members"
            type="text"
            value={header.teamMembersRaw}
            onChange={(e) =>
              onChangeHeader({ ...header, teamMembersRaw: e.target.value })
            }
            placeholder="Mr Amit Sharma, Ms Riya Gupta, CA Neha Das"
            className="w-full h-10 px-3 text-sm text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-md placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-colors"
          />
          <div className="mt-1.5 text-xs text-[var(--text-muted)] min-h-[18px]">
            {parsedMembers.length > 0 ? (
              <span>
                Team roster ({parsedMembers.length}):{' '}
                <span className="text-[var(--text-primary)] font-medium">
                  {parsedMembers.join(' · ')}
                </span>
              </span>
            ) : (
              <span>
                Names entered here automatically populate the assignment dropdown for every procedure.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
