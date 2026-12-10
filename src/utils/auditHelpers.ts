import { AUDIT_PROCEDURES, AUDIT_SECTIONS } from '../data/procedures';
import {
  AuditProcedure,
  ChecklistState,
  MissingMemberIssue,
  ProcedureEntry,
  SectionId,
  SectionSummary,
  StatusCounts,
} from '../types/audit';

export const EMPTY_ENTRY: ProcedureEntry = {
  status: '',
  assignedTo: '',
  remarks: '',
};

/**
 * Parse comma-separated team members cleanly, trimming whitespace and removing duplicates.
 */
export function parseTeamMembers(raw: string): string[] {
  const seen = new Set<string>();
  const members: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      members.push(trimmed);
    }
  }
  return members;
}

/**
 * Compute the final remark text for the Word working paper according to exact specification:
 * - If status === 'Completed' and custom remarks are blank -> "[Name] did the work of [audit procedure] and there were no adverse findings."
 * - If custom remarks are provided -> use custom remarks
 * - For Pending, In Progress, NA, or unmarked -> only show custom remarks if typed, otherwise empty string.
 */
export function resolveProcedureRemark(
  procedure: AuditProcedure,
  entry: ProcedureEntry | undefined
): string {
  const current = entry ?? EMPTY_ENTRY;
  const trimmedRemark = current.remarks.trim();

  if (trimmedRemark.length > 0) {
    return trimmedRemark;
  }

  if (current.status === 'Completed') {
    const memberName = current.assignedTo.trim();
    const cleanedProcedure = procedure.text.trim().replace(/\.$/, '');
    if (memberName) {
      return `${memberName} did the work of ${cleanedProcedure} and there were no adverse findings.`;
    }
  }

  return '';
}

export function computeOverallSummary(checklist: ChecklistState): StatusCounts {
  const counts: StatusCounts = {
    Completed: 0,
    Pending: 0,
    'In Progress': 0,
    NA: 0,
    unmarked: 0,
    total: AUDIT_PROCEDURES.length,
  };

  for (const proc of AUDIT_PROCEDURES) {
    const status = checklist[proc.id]?.status ?? '';
    if (status === 'Completed') counts.Completed += 1;
    else if (status === 'Pending') counts.Pending += 1;
    else if (status === 'In Progress') counts['In Progress'] += 1;
    else if (status === 'NA') counts.NA += 1;
    else counts.unmarked += 1;
  }

  return counts;
}

export function computeSectionSummaries(checklist: ChecklistState): SectionSummary[] {
  return AUDIT_SECTIONS.map((section) => {
    const procs = AUDIT_PROCEDURES.filter((p) => p.sectionId === section.id);
    const summary: SectionSummary = {
      sectionId: section.id,
      title: section.title,
      shortTitle: section.shortTitle,
      Completed: 0,
      Pending: 0,
      'In Progress': 0,
      NA: 0,
      unmarked: 0,
      total: procs.length,
    };

    for (const proc of procs) {
      const status = checklist[proc.id]?.status ?? '';
      if (status === 'Completed') summary.Completed += 1;
      else if (status === 'Pending') summary.Pending += 1;
      else if (status === 'In Progress') summary['In Progress'] += 1;
      else if (status === 'NA') summary.NA += 1;
      else summary.unmarked += 1;
    }

    return summary;
  });
}

/**
 * Validate mandatory team member rule:
 * Team member selection is mandatory ONLY when status === 'Completed'.
 */
export function findCompletedWithoutMember(checklist: ChecklistState): MissingMemberIssue[] {
  const issues: MissingMemberIssue[] = [];
  const sectionTitles = new Map<SectionId, string>(AUDIT_SECTIONS.map((s) => [s.id, s.title]));
  const sectionSerials: Record<string, number> = {};

  for (const proc of AUDIT_PROCEDURES) {
    sectionSerials[proc.sectionId] = (sectionSerials[proc.sectionId] || 0) + 1;
    const entry = checklist[proc.id];
    if (entry?.status === 'Completed' && !entry.assignedTo.trim()) {
      issues.push({
        procedureId: proc.id,
        sectionId: proc.sectionId,
        sectionTitle: sectionTitles.get(proc.sectionId) ?? proc.sectionId,
        subgroup: proc.subgroup,
        procedureText: proc.text,
        serialInSection: sectionSerials[proc.sectionId],
      });
    }
  }

  return issues;
}
