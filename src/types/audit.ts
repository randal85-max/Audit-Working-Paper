export type FinancialYear = 'FY 2024-25' | 'FY 2025-26' | 'FY 2026-27';

export const FINANCIAL_YEARS: FinancialYear[] = [
  'FY 2024-25',
  'FY 2025-26',
  'FY 2026-27',
];

export type ProcedureStatus = 'Completed' | 'Pending' | 'In Progress' | 'NA';

export const PROCEDURE_STATUSES: ProcedureStatus[] = [
  'Completed',
  'In Progress',
  'Pending',
  'NA',
];

export type SectionId =
  | 'balance-sheet'
  | 'profit-and-loss'
  | 'accounting-standard-compliance'
  | 'gst-compliance'
  | 'other-compliances';

export interface AuditSectionMeta {
  id: SectionId;
  title: string;
  shortTitle: string;
  description: string;
}

export interface AuditProcedure {
  id: string;
  sectionId: SectionId;
  subgroup: string;
  text: string;
}

export interface ProcedureEntry {
  status: ProcedureStatus | '';
  assignedTo: string;
  remarks: string;
}

export type ChecklistState = Record<string, ProcedureEntry>;

export interface EngagementHeader {
  auditeeName: string;
  financialYear: FinancialYear;
  teamMembersRaw: string;
}

export interface StatusCounts {
  Completed: number;
  Pending: number;
  'In Progress': number;
  NA: number;
  unmarked: number;
  total: number;
}

export interface SectionSummary extends StatusCounts {
  sectionId: SectionId;
  title: string;
  shortTitle: string;
}

export interface MissingMemberIssue {
  procedureId: string;
  sectionId: SectionId;
  sectionTitle: string;
  subgroup: string;
  procedureText: string;
  serialInSection: number;
}
