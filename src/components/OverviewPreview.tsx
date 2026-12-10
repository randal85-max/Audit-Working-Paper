import { useMemo } from 'react';
import { FileDown } from 'lucide-react';
import {
  EngagementHeader,
  SectionId,
  SectionSummary,
  StatusCounts,
} from '../types/audit';
import { ThemeId } from '../types/theme';
import { parseTeamMembers } from '../utils/auditHelpers';
import {
  renderOverallDonutChart,
  renderSectionBreakdownBarChart,
} from '../utils/charts';

interface OverviewPreviewProps {
  header: EngagementHeader;
  overallSummary: StatusCounts;
  sectionSummaries: SectionSummary[];
  theme: ThemeId;
  onJumpToSection: (sectionId: SectionId) => void;
  onGenerateWord: () => void;
  isGenerating: boolean;
}

export function OverviewPreview({
  header,
  overallSummary,
  sectionSummaries,
  theme,
  onJumpToSection,
  onGenerateWord,
  isGenerating,
}: OverviewPreviewProps) {
  const teamMembers = parseTeamMembers(header.teamMembersRaw);

  const donutAsset = useMemo(
    () => renderOverallDonutChart(overallSummary, theme),
    [overallSummary, theme]
  );

  const barAsset = useMemo(
    () => renderSectionBreakdownBarChart(sectionSummaries, theme),
    [sectionSummaries, theme]
  );

  const kpis: Array<{
    label: string;
    value: number;
    colorClass: string;
    subtext: string;
  }> = [
    {
      label: 'Completed',
      value: overallSummary.Completed,
      colorClass: 'text-[var(--status-completed)]',
      subtext: `${((overallSummary.Completed / overallSummary.total) * 100).toFixed(1)}% of total`,
    },
    {
      label: 'In Progress',
      value: overallSummary['In Progress'],
      colorClass: 'text-[var(--status-progress)]',
      subtext: `${((overallSummary['In Progress'] / overallSummary.total) * 100).toFixed(1)}% of total`,
    },
    {
      label: 'Pending',
      value: overallSummary.Pending,
      colorClass: 'text-[var(--status-pending)]',
      subtext: `${((overallSummary.Pending / overallSummary.total) * 100).toFixed(1)}% of total`,
    },
    {
      label: 'Not Applicable (NA)',
      value: overallSummary.NA,
      colorClass: 'text-[var(--status-na)]',
      subtext: `${((overallSummary.NA / overallSummary.total) * 100).toFixed(1)}% of total`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page 1 Preview Banner */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-6 transition-colors">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[var(--border-default)]">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-heading)]">
              Working Paper Overview — Page 1 Infographic Preview
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              These charts and metrics are embedded directly onto Page 1 of your generated Word (.docx) working paper (exported in print-ready light layout).
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateWord}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] bg-[var(--accent)] rounded-lg hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isGenerating ? 'Generating…' : 'Download Word (.docx)'}</span>
          </button>
        </div>

        {/* Auditee Metadata Summary Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-5 border-b border-[var(--border-default)]">
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Name of Auditee
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] mt-1">
              {header.auditeeName.trim() || 'Not yet entered'}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Financial Year
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] mt-1 font-mono tabular-nums">
              {header.financialYear}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              Audit Team Members
            </div>
            <div className="text-sm font-medium text-[var(--text-primary)] mt-1">
              {teamMembers.length > 0
                ? teamMembers.join(' · ')
                : 'Not yet entered'}
            </div>
          </div>
        </div>

        {/* 4-Column Flat KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-default)] pt-5">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="py-3 lg:py-1 lg:px-5 first:lg:pl-0">
              <div className="text-xs font-medium text-[var(--text-muted)]">
                {kpi.label}
              </div>
              <div
                className={`text-3xl font-bold font-mono tabular-nums mt-1 ${kpi.colorClass}`}
              >
                {kpi.value}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                {kpi.subtext}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live High-DPI Charts Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-4 flex items-center justify-center transition-colors">
          <img
            src={donutAsset.dataUrl}
            alt="Overall Audit Status Distribution Donut Chart"
            className="w-full h-auto max-w-[640px]"
          />
        </div>
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-4 flex items-center justify-center transition-colors">
          <img
            src={barAsset.dataUrl}
            alt="Per-Section Audit Status Breakdown Bar Chart"
            className="w-full h-auto max-w-[640px]"
          />
        </div>
      </div>

      {/* Section-by-Section Summary Table */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg overflow-hidden transition-colors">
        <div className="px-6 py-4 border-b border-[var(--border-default)]">
          <h3 className="text-base font-bold text-[var(--text-heading)]">
            Section-Wise Summary
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Click any section row to jump directly to its audit procedures.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-secondary)]">
                <th className="py-3 px-6">Audit Section</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-right text-[var(--status-completed)]">
                  Completed
                </th>
                <th className="py-3 px-4 text-right text-[var(--status-progress)]">
                  In Progress
                </th>
                <th className="py-3 px-4 text-right text-[var(--status-pending)]">
                  Pending
                </th>
                <th className="py-3 px-4 text-right text-[var(--status-na)]">
                  NA
                </th>
                <th className="py-3 px-6 text-right text-[var(--text-muted)]">
                  Unmarked
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]/70 text-sm">
              {sectionSummaries.map((sec, idx) => (
                <tr
                  key={sec.sectionId}
                  onClick={() => onJumpToSection(sec.sectionId)}
                  className="hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-6 font-medium text-[var(--text-primary)]">
                    <span className="font-mono text-xs text-[var(--text-muted)] mr-2.5">
                      0{idx + 1}.
                    </span>
                    {sec.title}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {sec.total}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[var(--status-completed)]">
                    {sec.Completed}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--status-progress)]">
                    {sec['In Progress']}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--status-pending)]">
                    {sec.Pending}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[var(--status-na)]">
                    {sec.NA}
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums text-[var(--text-muted)]">
                    {sec.unmarked}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
