import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import { MissingMemberIssue } from '../types/audit';

interface ValidationModalProps {
  issues: MissingMemberIssue[];
  onClose: () => void;
  onJumpToIssue: (issue: MissingMemberIssue) => void;
}

export function ValidationModal({
  issues,
  onClose,
  onJumpToIssue,
}: ValidationModalProps) {
  if (issues.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="validation-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-default)] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[var(--status-pending)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2
                id="validation-modal-title"
                className="text-base font-bold text-[var(--text-heading)]"
              >
                Select Team Member for Completed Procedures
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Word file generation is paused because{' '}
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {issues.length}{' '}
                  {issues.length === 1 ? 'procedure is' : 'procedures are'}
                </span>{' '}
                marked as Completed without selecting who performed the work.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Missing Items List */}
        <div className="overflow-y-auto divide-y divide-[var(--border-default)]/70 px-6 py-2">
          {issues.map((issue) => (
            <div
              key={issue.procedureId}
              className="py-3.5 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="text-xs text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-heading)]">
                    {issue.sectionTitle}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>{issue.subgroup}</span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">
                    #{String(issue.serialInSection).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-primary)] mt-1">
                  {issue.procedureText}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToIssue(issue)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--text-heading)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Assign</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] flex items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)]">
            Procedures marked Pending, In Progress, or NA do not require a team member.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] bg-[var(--accent)] rounded-md hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Review Checklist
          </button>
        </div>
      </div>
    </div>
  );
}
