/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ChecklistWorkspace } from './components/ChecklistWorkspace';
import { EngagementForm } from './components/EngagementForm';
import { Header, WorkspaceView } from './components/Header';
import { OverviewPreview } from './components/OverviewPreview';
import { ValidationModal } from './components/ValidationModal';
import { createSampleEngagement } from './data/procedures';
import {
  ChecklistState,
  EngagementHeader,
  FINANCIAL_YEARS,
  MissingMemberIssue,
  ProcedureEntry,
  SectionId,
} from './types/audit';
import { applyTheme, loadSavedTheme, ThemeId } from './types/theme';
import {
  computeOverallSummary,
  computeSectionSummaries,
  EMPTY_ENTRY,
  findCompletedWithoutMember,
  parseTeamMembers,
} from './utils/auditHelpers';
import { generateAuditWorkingPaperDocx } from './utils/docxGenerator';

const STORAGE_KEY = 'audit_working_paper_pro_v1';

const DEFAULT_HEADER: EngagementHeader = {
  auditeeName: '',
  financialYear: FINANCIAL_YEARS[0],
  teamMembersRaw: '',
};

interface SavedState {
  header: EngagementHeader;
  checklist: ChecklistState;
}

function loadSavedState(): SavedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { header: DEFAULT_HEADER, checklist: {} };
    }
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const financialYear = FINANCIAL_YEARS.includes(
      parsed.header?.financialYear as EngagementHeader['financialYear']
    )
      ? (parsed.header!.financialYear as EngagementHeader['financialYear'])
      : FINANCIAL_YEARS[0];

    return {
      header: {
        auditeeName:
          typeof parsed.header?.auditeeName === 'string'
            ? parsed.header.auditeeName
            : '',
        financialYear,
        teamMembersRaw:
          typeof parsed.header?.teamMembersRaw === 'string'
            ? parsed.header.teamMembersRaw
            : '',
      },
      checklist:
        parsed.checklist && typeof parsed.checklist === 'object'
          ? parsed.checklist
          : {},
    };
  } catch {
    return { header: DEFAULT_HEADER, checklist: {} };
  }
}

export default function App() {
  const [initialState] = useState<SavedState>(() => loadSavedState());
  const [theme, setTheme] = useState<ThemeId>(() => loadSavedTheme());
  const [header, setHeader] = useState<EngagementHeader>(initialState.header);
  const [checklist, setChecklist] = useState<ChecklistState>(
    initialState.checklist
  );
  const [activeView, setActiveView] = useState<WorkspaceView>('checklist');
  const [activeSection, setActiveSection] =
    useState<SectionId>('balance-sheet');
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [validationIssues, setValidationIssues] = useState<
    MissingMemberIssue[]
  >([]);
  const [highlightedProcedureId, setHighlightedProcedureId] = useState<
    string | null
  >(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Sync theme to document root and localStorage
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Persist draft in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ header, checklist })
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [header, checklist]);

  const teamMembers = useMemo(
    () => parseTeamMembers(header.teamMembersRaw),
    [header.teamMembersRaw]
  );

  const overallSummary = useMemo(
    () => computeOverallSummary(checklist),
    [checklist]
  );

  const sectionSummaries = useMemo(
    () => computeSectionSummaries(checklist),
    [checklist]
  );

  const missingMemberCount = useMemo(
    () => findCompletedWithoutMember(checklist).length,
    [checklist]
  );

  const hasAnyEntries = useMemo(() => {
    if (header.auditeeName.trim() || header.teamMembersRaw.trim()) return true;
    return Object.values(checklist).some(
      (entry) => entry.status !== '' || entry.remarks.trim() !== ''
    );
  }, [header, checklist]);

  const handleUpdateEntry = useCallback(
    (procedureId: string, patch: Partial<ProcedureEntry>) => {
      setChecklist((prev) => {
        const existing = prev[procedureId] ?? EMPTY_ENTRY;
        const next: ProcedureEntry = { ...existing, ...patch };
        return { ...prev, [procedureId]: next };
      });
    },
    []
  );

  const handleLoadSample = useCallback(() => {
    const sample = createSampleEngagement();
    setHeader(sample.header);
    setChecklist(sample.checklist);
    setValidationAttempted(false);
    setValidationIssues([]);
    setBanner({
      type: 'success',
      message:
        'Loaded a sample audit engagement for Meridian Precision Engineering Pvt. Ltd. You can edit any procedure or export the Word file immediately.',
    });
  }, []);

  const handleResetAll = useCallback(() => {
    setHeader(DEFAULT_HEADER);
    setChecklist({});
    setValidationAttempted(false);
    setValidationIssues([]);
    setHighlightedProcedureId(null);
    setBanner(null);
  }, []);

  const handleJumpToIssue = useCallback((issue: MissingMemberIssue) => {
    setValidationIssues([]);
    setActiveView('checklist');
    setActiveSection(issue.sectionId);
    setHighlightedProcedureId(issue.procedureId);

    window.setTimeout(() => {
      const row = document.getElementById(
        `procedure-row-${issue.procedureId}`
      );
      if (row) {
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const select = document.getElementById(
        `member-${issue.procedureId}`
      ) as HTMLSelectElement | null;
      if (select) {
        select.focus();
      }
    }, 80);

    window.setTimeout(() => {
      setHighlightedProcedureId((current) =>
        current === issue.procedureId ? null : current
      );
    }, 3500);
  }, []);

  const handleGenerateWord = useCallback(async () => {
    setBanner(null);
    const issues = findCompletedWithoutMember(checklist);
    if (issues.length > 0) {
      setValidationAttempted(true);
      setValidationIssues(issues);
      return;
    }

    setValidationAttempted(false);
    setIsGenerating(true);

    try {
      const { blob, fileName } = await generateAuditWorkingPaperDocx(
        header,
        checklist
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setBanner({
        type: 'success',
        message: `Generated and downloaded ${fileName} with Page 1 infographic charts and all five checklist sections.`,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Unexpected error';
      setBanner({
        type: 'error',
        message: `Could not generate the Word working paper (${detail}). Please try again.`,
      });
    } finally {
      setIsGenerating(false);
    }
  }, [header, checklist]);

  const markedTotal =
    overallSummary.Completed +
    overallSummary['In Progress'] +
    overallSummary.Pending +
    overallSummary.NA;
  const progressPct =
    overallSummary.total > 0
      ? Math.round((markedTotal / overallSummary.total) * 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        onGenerateWord={handleGenerateWord}
        isGenerating={isGenerating}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Feedback Banner */}
        {banner && (
          <div
            role="status"
            className="flex items-start justify-between gap-4 px-4 py-3 rounded-lg border text-sm"
            style={
              banner.type === 'success'
                ? {
                    backgroundColor: 'var(--success-bg)',
                    borderColor: 'var(--success-border)',
                    color: 'var(--success-text)',
                  }
                : {
                    backgroundColor: 'var(--error-bg)',
                    borderColor: 'var(--error-border)',
                    color: 'var(--error-text)',
                  }
            }
          >
            <div className="flex items-start gap-2.5">
              {banner.type === 'success' ? (
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span>{banner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss message"
              className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Engagement Header Form */}
        <EngagementForm
          header={header}
          onChangeHeader={setHeader}
          onLoadSample={handleLoadSample}
          onResetAll={handleResetAll}
          hasAnyEntries={hasAnyEntries}
          theme={theme}
          onChangeTheme={setTheme}
        />

        {/* Quiet Overall Progress Strip */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg px-5 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums">
            <span className="font-semibold text-[var(--text-heading)]">
              Overall Progress: {markedTotal}/{overallSummary.total} ({progressPct}%)
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="text-[var(--status-completed)] font-medium">
              {overallSummary.Completed} Completed
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="text-[var(--status-progress)] font-medium">
              {overallSummary['In Progress']} In Progress
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="text-[var(--status-pending)] font-medium">
              {overallSummary.Pending} Pending
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              ·
            </span>
            <span className="text-[var(--status-na)] font-medium">
              {overallSummary.NA} NA
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {missingMemberCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setValidationAttempted(true);
                  setValidationIssues(findCompletedWithoutMember(checklist));
                }}
                className="text-xs font-medium text-[var(--status-pending)] hover:underline whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                {missingMemberCount} Completed missing assignee
              </button>
            )}
            <div
              className="w-36 h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden hidden sm:block"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[var(--accent)] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Active View */}
        {activeView === 'checklist' ? (
          <ChecklistWorkspace
            activeSection={activeSection}
            onChangeSection={setActiveSection}
            checklist={checklist}
            teamMembers={teamMembers}
            sectionSummaries={sectionSummaries}
            validationAttempted={validationAttempted}
            highlightedProcedureId={highlightedProcedureId}
            onUpdateEntry={handleUpdateEntry}
          />
        ) : (
          <OverviewPreview
            header={header}
            overallSummary={overallSummary}
            sectionSummaries={sectionSummaries}
            theme={theme}
            onJumpToSection={(secId) => {
              setActiveSection(secId);
              setActiveView('checklist');
            }}
            onGenerateWord={handleGenerateWord}
            isGenerating={isGenerating}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] mt-8 transition-colors">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>Audit Working Paper Pro</span>
          <span>
            Draft entries save automatically in your browser · Word (.docx) files generate locally
          </span>
        </div>
      </footer>

      <ValidationModal
        issues={validationIssues}
        onClose={() => setValidationIssues([])}
        onJumpToIssue={handleJumpToIssue}
      />
    </div>
  );
}
