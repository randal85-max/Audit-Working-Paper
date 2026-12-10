import { useMemo, useState } from 'react';
import { Search, X, AlertCircle } from 'lucide-react';
import { AUDIT_PROCEDURES, AUDIT_SECTIONS } from '../data/procedures';
import {
  ChecklistState,
  ProcedureEntry,
  ProcedureStatus,
  SectionId,
  SectionSummary,
} from '../types/audit';
import { EMPTY_ENTRY } from '../utils/auditHelpers';

type StatusFilter = 'all' | ProcedureStatus | 'unmarked';

interface ChecklistWorkspaceProps {
  activeSection: SectionId;
  onChangeSection: (id: SectionId) => void;
  checklist: ChecklistState;
  teamMembers: string[];
  sectionSummaries: SectionSummary[];
  validationAttempted: boolean;
  highlightedProcedureId: string | null;
  onUpdateEntry: (procedureId: string, patch: Partial<ProcedureEntry>) => void;
}

const STATUS_BUTTONS: Array<{
  value: ProcedureStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: 'Completed',
    label: 'Completed',
    activeClass: 'bg-[#15803D] text-white border-[#15803D]',
  },
  {
    value: 'In Progress',
    label: 'In Progress',
    activeClass: 'bg-[#B45309] text-white border-[#B45309]',
  },
  {
    value: 'Pending',
    label: 'Pending',
    activeClass: 'bg-[#B91C1C] text-white border-[#B91C1C]',
  },
  {
    value: 'NA',
    label: 'NA',
    activeClass: 'bg-slate-600 text-white border-slate-600',
  },
];

const FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'Completed', label: 'Completed' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Pending', label: 'Pending' },
  { value: 'NA', label: 'NA' },
  { value: 'unmarked', label: 'Unmarked' },
];

export function ChecklistWorkspace({
  activeSection,
  onChangeSection,
  checklist,
  teamMembers,
  sectionSummaries,
  validationAttempted,
  highlightedProcedureId,
  onUpdateEntry,
}: ChecklistWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const activeSectionMeta = useMemo(
    () => AUDIT_SECTIONS.find((s) => s.id === activeSection) ?? AUDIT_SECTIONS[0],
    [activeSection]
  );

  const activeSummary = useMemo(
    () =>
      sectionSummaries.find((s) => s.sectionId === activeSection) ??
      sectionSummaries[0],
    [sectionSummaries, activeSection]
  );

  const sectionProcedures = useMemo(
    () =>
      AUDIT_PROCEDURES.filter((p) => p.sectionId === activeSection).map(
        (proc, idx) => ({
          ...proc,
          serial: idx + 1,
        })
      ),
    [activeSection]
  );

  const filteredProcedures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sectionProcedures.filter((proc) => {
      const entry = checklist[proc.id] ?? EMPTY_ENTRY;
      if (statusFilter === 'unmarked' && entry.status !== '') return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'unmarked' &&
        entry.status !== statusFilter
      ) {
        return false;
      }
      if (q) {
        return (
          proc.text.toLowerCase().includes(q) ||
          proc.subgroup.toLowerCase().includes(q) ||
          entry.remarks.toLowerCase().includes(q) ||
          entry.assignedTo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [sectionProcedures, checklist, searchQuery, statusFilter]);

  const groupedProcedures = useMemo(() => {
    const groups: Array<{
      subgroup: string;
      items: typeof filteredProcedures;
    }> = [];
    for (const proc of filteredProcedures) {
      const last = groups[groups.length - 1];
      if (!last || last.subgroup !== proc.subgroup) {
        groups.push({ subgroup: proc.subgroup, items: [proc] });
      } else {
        last.items.push(proc);
      }
    }
    return groups;
  }, [filteredProcedures]);

  const handleStatusToggle = (procedureId: string, nextStatus: ProcedureStatus) => {
    const current = checklist[procedureId] ?? EMPTY_ENTRY;
    if (current.status === nextStatus) {
      onUpdateEntry(procedureId, { status: '', assignedTo: '' });
    } else {
      onUpdateEntry(procedureId, { status: nextStatus });
    }
  };

  return (
    <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg overflow-hidden transition-colors">
      {/* Five Ordered Section Tabs */}
      <div
        role="tablist"
        aria-label="Audit Checklist Sections"
        className="flex items-center overflow-x-auto border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-2 sm:px-4"
      >
        {AUDIT_SECTIONS.map((sec, idx) => {
          const summary = sectionSummaries[idx];
          const isActive = sec.id === activeSection;
          const markedCount =
            summary.Completed +
            summary['In Progress'] +
            summary.Pending +
            summary.NA;

          return (
            <button
              key={sec.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => {
                onChangeSection(sec.id);
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className={`relative flex items-center gap-2.5 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
                isActive
                  ? 'border-[var(--accent)] text-[var(--text-heading)] bg-[var(--bg-surface)] font-semibold'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <span>{sec.title}</span>
              <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {markedCount}/{summary.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Section Info & Filter Toolbar */}
      <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-default)] bg-[var(--bg-surface)] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-heading)]">
              {activeSectionMeta.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
              <span className="font-semibold text-[var(--status-completed)]">
                {activeSummary.Completed} Completed
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="font-medium text-[var(--status-na)]">
                {activeSummary.NA} NA
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="text-[var(--status-progress)]">
                {activeSummary['In Progress']} In Progress
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="text-[var(--status-pending)]">
                {activeSummary.Pending} Pending
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span className="text-[var(--text-muted)]">
                {activeSummary.unmarked} Unmarked of {activeSummary.total}
              </span>
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-[230px]">
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter procedures..."
                aria-label="Filter procedures in this section"
                className="w-full h-9 pl-9 pr-8 text-xs text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-default)] rounded-md placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter by status"
              className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-md overflow-x-auto"
            >
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === opt.value
                      ? 'bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Procedure Rows */}
      {groupedProcedures.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No audit procedures match the current filter.
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Clear your search query or switch the status filter back to All.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
            className="mt-4 px-3.5 py-2 text-xs font-medium text-[var(--text-heading)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] rounded-md transition-colors cursor-pointer"
          >
            Show All Procedures
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-default)]">
          {groupedProcedures.map((group) => (
            <div key={group.subgroup}>
              {/* Subgroup Header */}
              <div className="px-5 sm:px-6 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-default)]">
                <h3 className="text-xs font-semibold text-[var(--text-heading)] tracking-wide">
                  {group.subgroup}
                </h3>
              </div>

              <div className="divide-y divide-[var(--border-default)]/70">
                {group.items.map((proc) => {
                  const entry = checklist[proc.id] ?? EMPTY_ENTRY;
                  const hasStatus = entry.status !== '';
                  const isCompleted = entry.status === 'Completed';
                  const missingMandatoryMember =
                    isCompleted && !entry.assignedTo.trim();
                  const showErrorState =
                    validationAttempted && missingMandatoryMember;
                  const isHighlighted = highlightedProcedureId === proc.id;

                  const memberOptions =
                    entry.assignedTo &&
                    !teamMembers.includes(entry.assignedTo)
                      ? [entry.assignedTo, ...teamMembers]
                      : teamMembers;

                  const remarksPlaceholder =
                    isCompleted && entry.assignedTo.trim()
                      ? `Default if blank: "${entry.assignedTo.trim()} did the work of ${proc.text.replace(/\.$/, '')} and there were no adverse findings."`
                      : 'Optional remarks or working paper reference…';

                  return (
                    <div
                      key={proc.id}
                      id={`procedure-row-${proc.id}`}
                      className="px-5 sm:px-6 py-4 transition-colors hover:bg-[var(--bg-hover)]"
                      style={
                        isHighlighted
                          ? { backgroundColor: 'var(--highlight-row)' }
                          : showErrorState
                            ? { backgroundColor: 'var(--error-bg)' }
                            : undefined
                      }
                    >
                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                        {/* Serial + Procedure Prose */}
                        <div className="xl:col-span-5 flex items-start gap-3">
                          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums pt-0.5 w-6 shrink-0 select-none">
                            {String(proc.serial).padStart(2, '0')}
                          </span>
                          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                            {proc.text}
                          </p>
                        </div>

                        {/* Status Selector + Conditional Team Member Dropdown */}
                        <div className="xl:col-span-4 flex flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <div
                              role="group"
                              aria-label={`Status for procedure ${proc.serial}`}
                              className="inline-flex items-center rounded-md border border-[var(--border-default)] bg-[var(--bg-subtle)] p-0.5"
                            >
                              {STATUS_BUTTONS.map((btn) => {
                                const selected = entry.status === btn.value;
                                return (
                                  <button
                                    key={btn.value}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() =>
                                      handleStatusToggle(proc.id, btn.value)
                                    }
                                    className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                                      selected
                                        ? btn.activeClass
                                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Team Member Dropdown: appears immediately once ANY status is selected */}
                            {hasStatus && (
                              <div className="flex-1 min-w-[175px]">
                                <label
                                  htmlFor={`member-${proc.id}`}
                                  className="sr-only"
                                >
                                  Team member for procedure {proc.serial}
                                </label>
                                <select
                                  id={`member-${proc.id}`}
                                  value={entry.assignedTo}
                                  onChange={(e) =>
                                    onUpdateEntry(proc.id, {
                                      assignedTo: e.target.value,
                                    })
                                  }
                                  className={`w-full h-8.5 px-2.5 text-xs rounded-md bg-[var(--bg-input)] border transition-colors cursor-pointer focus:outline-none focus:ring-2 ${
                                    showErrorState
                                      ? 'border-red-500 text-[var(--error-text)] focus:border-red-500 focus:ring-red-500/20'
                                      : missingMandatoryMember
                                        ? 'border-amber-500 text-[var(--text-primary)] focus:border-[var(--accent)] focus:ring-[var(--accent)]/20'
                                        : 'border-[var(--border-strong)] text-[var(--text-primary)] focus:border-[var(--accent)] focus:ring-[var(--accent)]/20'
                                  }`}
                                >
                                  <option value="">
                                    {memberOptions.length === 0
                                      ? 'Enter team members in header first'
                                      : isCompleted
                                        ? 'Select performed by (required)…'
                                        : 'Assign team member (optional)…'}
                                  </option>
                                  {memberOptions.map((member) => (
                                    <option key={member} value={member}>
                                      {member}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          {/* Clear validation cue when Completed lacks a team member */}
                          {showErrorState && (
                            <div className="flex items-center gap-1.5 text-xs text-[var(--error-text)] font-medium">
                              <AlertCircle
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                Please select who performed this completed procedure.
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Optional Remarks Input */}
                        <div className="xl:col-span-3">
                          <label
                            htmlFor={`remarks-${proc.id}`}
                            className="sr-only"
                          >
                            Remarks for procedure {proc.serial}
                          </label>
                          <input
                            id={`remarks-${proc.id}`}
                            type="text"
                            value={entry.remarks}
                            onChange={(e) =>
                              onUpdateEntry(proc.id, {
                                remarks: e.target.value,
                              })
                            }
                            placeholder={remarksPlaceholder}
                            title={remarksPlaceholder}
                            className="w-full h-9 px-3 text-xs text-[var(--text-primary)] bg-[var(--bg-input)] border border-[var(--border-default)] rounded-md placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
