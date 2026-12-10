import { AuditProcedure, AuditSectionMeta, ChecklistState, EngagementHeader } from '../types/audit';

export const AUDIT_SECTIONS: AuditSectionMeta[] = [
  {
    id: 'balance-sheet',
    title: 'Balance Sheet',
    shortTitle: 'Balance Sheet',
    description: 'Non-current assets, current assets, equity, borrowings, provisions, deferred tax, and liabilities.',
  },
  {
    id: 'profit-and-loss',
    title: 'Profit and Loss',
    shortTitle: 'Profit & Loss',
    description: 'Revenue from operations, other income, purchases, inventory movements, payroll, finance, and expenses.',
  },
  {
    id: 'accounting-standard-compliance',
    title: 'Accounting Standard Compliance',
    shortTitle: 'AS / Ind AS',
    description: 'AS and Ind AS compliance covering leases, financial instruments, revenue, grants, OCI, RPTs, and going concern.',
  },
  {
    id: 'gst-compliance',
    title: 'GST Compliance',
    shortTitle: 'GST Compliance',
    description: 'GSTR-1, GSTR-3B, GSTR-2B/2A reconciliations, input tax credit ledgers, and indirect tax receivables.',
  },
  {
    id: 'other-compliances',
    title: 'Other Compliances',
    shortTitle: 'Other Compliances',
    description: 'CARO 2020 reporting, Schedule III disclosures, TDS, PF/ESIC/PT, MSME 43B(h), ROC charges, and Customs/EPCG.',
  },
];

interface RawProcedureGroup {
  sectionId: AuditSectionMeta['id'];
  subgroup: string;
  items: string[];
}

const RAW_PROCEDURE_GROUPS: RawProcedureGroup[] = [
  // =========================================================================
  // 1. BALANCE SHEET
  // =========================================================================
  {
    sectionId: 'balance-sheet',
    subgroup: 'Property, Plant & Equipment (PPE)',
    items: [
      'Obtain PPE Register; verify useful life, residual value and depreciation rate as per Schedule II / AS 10 / Ind AS 16',
      'Reperform depreciation computation to check accuracy',
      'Substantive testing of additions and disposals during the year',
      'Verify title deeds of immovable property; check joint-name disclosures',
      'Check revaluation of PPE during year; obtain registered valuer report',
      'Verify assets destroyed / decapitalised — check WDV written off',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Capital Work-In-Progress (CWIP)',
    items: [
      'Obtain CWIP movement sheet; verify ageing schedule',
      'Obtain installation / completion certificates for CWIP capitalised during year',
      'Verify CWIP completion plan for overdue / cost-overrun projects',
      'Obtain status report of major projects as at year end',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Intangible Assets / Intangible Assets under Development',
    items: [
      'Verify ownership of patents/trademarks from register / certificate',
      'Ensure trademark renewal not lapsed; verify renewal fee payment',
      'Review R&D expense account — check if any amount requires capitalisation',
      'Verify Intangible Assets under Development — check approval and capitalisation criteria',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Non-Current Investments',
    items: [
      'Obtain lead schedule; verify board approval for investments',
      'Carry out physical inspection of share certificates / demat statement',
      'Verify DP / custodial statement confirming holdings',
      'Verify any permanent diminution / impairment in value',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Non-Current Loans & Advances (Security Deposits)',
    items: [
      'Obtain schedule of security deposits; verify additions and deletions',
      'Check classification Current vs Non-Current on basis of agreements',
      'Check allowance for doubtful deposits on inactive / long-standing deposits',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Other Financial Assets (Non-Current) & Government Grants',
    items: [
      'Obtain FD movement chart with interest working',
      'Verify FD certificates and bank confirmations',
      'Obtain schedule for insurance claims receivable; check allowance if any',
      'Obtain list of Government Grants; verify acknowledgement letters',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Other Non-Current Assets (Prepaid / Capital Advances)',
    items: [
      'Obtain and verify Prepaid Expenses schedule; check Current vs NC bifurcation',
      'Obtain list of Capital Advances; verify agreements and ageing',
      'Check movement and status of capital advances — any impairment needed?',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Inventories',
    items: [
      'Perform Cost vs NRV testing',
      'Obtain and verify physical verification report; check differences',
      'Obtain confirmations from inventory held at third-party locations',
      'Obtain inventory ageing; check provision for slow-moving / obsolete items',
      'Obtain schedule for stores, spares and consumables',
      'Verify roll-backward / roll-forward procedures if physical verification not at year end',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Trade Receivables',
    items: [
      'Obtain party-wise ageing schedule (disputed / undisputed)',
      'Float balance confirmations to sample customers (document SA 505 compliance)',
      'Obtain subsequent bank statements; check subsequent clearances',
      'Obtain reconciliation for parties confirming balance differences',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Cash & Cash Equivalents',
    items: [
      'Obtain list of all bank accounts; obtain bank statements for the year',
      'Obtain Bank Reconciliation Statement for year end; check long-pending items',
      'Float direct bank balance confirmations; receive confirmations',
      'Physically verify cash on hand; obtain cash certificate from management',
      'Verify FD certificates (upto 12 months maturity) and interest working',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Current Loans & Advances & Other Current Assets',
    items: [
      'Obtain schedule of current security deposits; verify additions and deletions on sample basis',
      'Verify Current vs Non-Current classification per agreements',
      'Obtain balance confirmations from sample parties',
      'Obtain and verify Prepaid Expenses schedule; verify sample agreements',
      'Obtain list of Imprest Advances; check ageing and confirm from employees',
      'Obtain list of Advance to Suppliers; check ageing and allowance for doubtful advances',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Equity Share Capital / Partners’ Capital & Reserves',
    items: [
      'Verify authorised and issued capital from MCA master data / Registration Certificate',
      'Obtain list of shareholders / partners as at year end',
      'Obtain and verify direct confirmation from shareholders / partners',
      'Trace movements in capital during the year; verify supporting documents',
      'Verify retained earnings / P&L balance with prior year financial statements',
      'Check correct transfer of current year profit / loss',
      'Verify impact of buyback, reissue of shares, revaluation reserve if any',
      'Verify other reserves movement — Capital Redemption Reserve, Securities Premium etc.',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Long-Term & Short-Term Borrowings',
    items: [
      'Obtain sanction letters and loan agreements for all outstanding borrowings',
      'Obtain balance confirmation from banks / lenders as at year end',
      'Obtain loan repayment schedule; verify principal repaid from bank statements',
      'Verify interest accrued working; map with loan agreements',
      'Check borrowing utilisation — verify purpose as per sanction letter',
      'Check stock statements / other returns submitted to banks are in agreement with books',
      'Check Current vs Non-Current classification of borrowings',
      'Obtain sanction letters for short-term borrowings; verify outstanding balance from bank statement / confirmation',
      'Check stock statement submitted to bank for working capital is in agreement with books',
      'Verify interest accrued but not due on borrowings',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Deferred Grant, Non-Current Provisions & Deferred Tax',
    items: [
      'Obtain schedule for Government Grants; verify active EPCG licences',
      'Obtain closure letters for licences closed during year',
      'Verify deferred grant derecognised against assets destroyed / disposed',
      'Obtain actuarial valuation report for Gratuity and Leave Encashment',
      'Verify data sent to actuary; check assumptions (discount rate, salary escalation, mortality)',
      'Obtain decommissioning / site restoration working; verify unwinding of provision',
      'Verify Current vs Non-Current split of provisions',
      'Obtain DTL/DTA computation; verify book value vs tax base of major items',
      'Check timing / temporary differences — depreciation, provisions, lease etc.',
      'Verify recognition of DTA — check probability of future taxable profits',
      'Verify correct recognition of deferred tax in P&L vs OCI',
    ],
  },
  {
    sectionId: 'balance-sheet',
    subgroup: 'Trade Payables & Other Current Liabilities',
    items: [
      'Obtain party-wise list of creditors with ageing (disputed / undisputed)',
      'Obtain vendor-wise list of open invoices',
      'Float balance confirmations to sample vendors (SA 505 compliance)',
      'Verify subsequent payments from April bank statement',
      'Verify employee benefits payable — obtain employee-wise schedule for salary payable',
      'Check pending Full & Final settlements if any',
      'Obtain PO / agreements for capital creditors to verify capital nature',
      'Obtain balance confirmation for capital creditors (related parties separately)',
      'Obtain active forward contracts; verify MTM liability working from bank',
      'Reperform MTM computation as per industry standard rates',
      'Obtain actuarial report for current portion of Gratuity and Leave Encashment',
      'Obtain details of expense provisions — verify authorisation and estimates',
      'Verify provision for Income Tax (current year) computation',
      'Obtain list of customers from whom advances received; verify ageing',
      'Verify distributor scheme provision with approvals and calculations',
    ],
  },

  // =========================================================================
  // 2. PROFIT AND LOSS
  // =========================================================================
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Revenue from Operations',
    items: [
      'Perform sales walkthrough; test operating effectiveness of controls',
      'Substantive testing on sample invoices — verify with delivery challans, e-way bills',
      'Perform sales analytical (month-wise, product-wise, segment-wise YoY)',
      'Perform cut-off testing — verify invoices raised just before and after year end',
      'Perform test of details for Other Operating Revenue (scrap, export incentives etc.)',
      'Check sequence of invoice series; identify cancelled invoices',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Other Income',
    items: [
      'Verify interest on Income Tax Refund from refund order and bank statement',
      'Obtain forex fluctuation working; verify gain computation',
      'Obtain and verify ECL written-back working',
      'Verify dividend income — accrual on establishment of right to receive',
      'Substantive testing for miscellaneous income items',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Cost of Materials Consumed / Purchase of Stock-in-Trade',
    items: [
      'Substantive testing of purchase invoices',
      'Test of Controls on purchase process',
      'Perform purchase cut-off testing',
      'Reconcile purchase register with books of account',
      'Verify inventory destroyed / written off — check insurance claim filed',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Changes in Inventories',
    items: [
      'Reconcile opening and closing stock with Balance Sheet inventory figures',
      'Cross-refer to Inventory caption work in Balance Sheet section',
      'Verify WIP, Finished Goods and SIT movement schedule',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Employee Benefit Expenses',
    items: [
      'Obtain summary of monthly salary sheets; verify CTC structure',
      'Verify salary of sample employees from appointment letters',
      'Perform file testing for new joiners and leavers during the year',
      'Send confirmation mails to sample employees (ghost employee check)',
      'Verify bonus / ex-gratia — check management approval',
      'Obtain expat computation and verify from debit notes of parent company',
      'Verify contract manpower invoices and contractor agreements on sample basis',
      'Verify actuarial report for Gratuity and Leave Encashment (refer Provisions)',
      'Substantive testing for Staff Welfare Expenses',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Depreciation, Amortisation & Finance Costs',
    items: [
      'Obtain PPE Register; verify useful life and residual value',
      'Reperform depreciation computation for P&L charge accuracy',
      'Verify amortisation of leasehold land / intangibles',
      'Obtain and verify interest schedule; reperform calculations',
      'Verify interest rates from sanction letters / bank advice',
      'Verify unwinding of discount on decommissioning provision',
      'Obtain forex fluctuation working; verify exchange differences on borrowings',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Other Expenses',
    items: [
      'Select sample vouchers; verify invoices, authorisation, TDS compliance',
      'Analytical review on major heads — Power & Fuel, Repairs, Rent, Travelling',
      'Verify Royalty — obtain original agreement; check computation against sales',
      'Obtain Legal & Professional schedule; verify statutory audit / internal audit fees with proposals',
      'Check Legal case confirmation from legal vendors',
      'Verify Insurance — check from insurance policies; ensure pre-paid portion separated',
      'Obtain Selling & Distribution analytical — verify monthly provision vs actuals',
      'Verify Freight — obtain allocation sheets; test sample with invoices',
      'Verify Loss on Sale of PPE — obtain disposal documents and sale invoices',
      'Verify MTM Loss on Derivatives — obtain forward contract notes and bank MTM calculations',
      'Verify Miscellaneous Expenses — substantive testing on sample',
      'Ensure capital expenditure not incorrectly charged to revenue',
    ],
  },
  {
    sectionId: 'profit-and-loss',
    subgroup: 'Exceptional Items & Income Taxes',
    items: [
      'Obtain detailed breakup of exceptional items; verify materiality and non-recurring nature',
      'Substantive testing for exceptional items booked',
      'Verify appropriate disclosure of exceptional items in financial statements',
      'Verify current tax computation with tax returns / advance tax challan',
      'Reconcile book profit vs taxable income (key differences)',
      'Verify deferred tax working (refer DTA/DTL in Balance Sheet section)',
      'Check correct recognition of prior year excess / short provision',
    ],
  },

  // =========================================================================
  // 3. ACCOUNTING STANDARD COMPLIANCE
  // =========================================================================
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Leases (Ind AS 116 / AS 19)',
    items: [
      'Obtain ROU Asset working as per Ind AS 116; verify accuracy',
      'Obtain and recompute Ind AS 116 / AS 19 lease liability working',
      'Obtain lease agreements; verify lease terms, rent escalation and options',
      'Verify discount rate used for PV computation',
      'Check correct bifurcation between Current and Non-Current lease liability',
      'Verify ROU Asset computation and depreciation',
      'Obtain and recompute Current Lease Liability as per Ind AS 116',
      'Verify ROU Asset depreciation per Ind AS 116 working',
      'Obtain and verify Ind AS 116 interest on Lease Liability',
      'Verify Rent expenses — check agreements; test Ind AS 116 short-term / low-value exclusions',
    ],
  },
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Financial Instruments & ECL (Ind AS 109 / AS 13 / AS 30 / AS 36)',
    items: [
      'Check investment valuation as per AS 13 / Ind AS 109 / Ind AS 28',
      'Verify Ind AS 109 / AS 30 discounting working for security deposits',
      'Verify ECL / provision for doubtful debts working (Ind AS 109 / AS 36)',
      'Verify Ind AS 109 / EIR working for interest income on financial assets',
      'Obtain ECL provision working in expenses; verify as per Ind AS 109',
    ],
  },
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Revenue, Inventory, Grants & Intangibles (Ind AS 115 / AS 9 / AS 2 / AS 12 / Ind AS 102)',
    items: [
      'Verify revenue recognition criteria as per Ind AS 115 / AS 9 — performance obligations, transaction price etc.',
      'Check inventory valuation — Weighted Average / FIFO as per accounting policy (AS 2 / Ind AS 2)',
      'Ensure internally generated intangibles are NOT recognised',
      'Verify Government Grants treatment as per AS 12 / Ind AS 20',
      'Verify Government Grant income as per Ind AS 20 / AS 12 — match with deferred grant schedule',
      'Check ESOP accounting as per Ind AS 102 / Guidance Note if applicable',
    ],
  },
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Prior Period Items & Other Comprehensive Income (AS 5 / Ind AS 8 / OCI)',
    items: [
      'Check prior period errors — verify correct treatment as per AS 5 / Ind AS 8',
      'Verify actuarial gains/losses on defined benefit plans from actuarial report',
      'Verify fair value changes on equity instruments through OCI',
      'Check tax impact on OCI items',
    ],
  },
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Related Party Transactions (AS 18 / Ind AS 24)',
    items: [
      'Obtain complete list of related parties from management',
      'Verify completeness of related party list with MCA data, shareholding etc.',
      'Obtain transaction-wise listing of all related party transactions during year',
      'Check approval from Board / Audit Committee for RPTs',
      'Verify pricing of RPTs — check arm’s length / transfer pricing documentation',
      'Verify RPT disclosures in Notes to Accounts as per Schedule III',
    ],
  },
  {
    sectionId: 'accounting-standard-compliance',
    subgroup: 'Contingent Liabilities, Commitments & Going Concern',
    items: [
      'Obtain list of pending litigations (Income Tax, GST, Civil, Labour)',
      'Obtain management representation on contingent liabilities',
      'Obtain legal opinion / external counsel confirmation for significant matters',
      'Verify capital commitments — check contracts signed but work not started',
      'Check disclosure adequacy of contingencies and commitments in Notes to Accounts',
      'Review latest financial data — net worth, cash flows, profitability trend',
      'Identify indicators of going concern doubt (negative net worth, default in loans etc.)',
      'Obtain management’s assessment and future business plan if applicable',
      'Verify adequacy of going concern disclosures in financial statements',
    ],
  },

  // =========================================================================
  // 4. GST COMPLIANCE
  // =========================================================================
  {
    sectionId: 'gst-compliance',
    subgroup: 'Outward Liability & GST Returns',
    items: [
      'Reconcile GST Output Liability with sales register (GSTR-1 vs books)',
      'Map sales with GST outward liability; reconcile GSTR-3B vs books',
    ],
  },
  {
    sectionId: 'gst-compliance',
    subgroup: 'Input Tax Credit & Indirect Tax Receivables',
    items: [
      'Reconcile GST Input with GSTR-2B / 2A; obtain reasons for differences',
      'Reconcile purchase register with GST portal (GSTR-2B / ITC ledger)',
      'Verify statutory receivables — VAT / Tax Receivable from Exports etc.',
    ],
  },

  // =========================================================================
  // 5. OTHER COMPLIANCES
  // =========================================================================
  {
    sectionId: 'other-compliances',
    subgroup: 'CARO 2020 Reporting (Companies Only)',
    items: [
      'Check CARO disclosures for PPE (if applicable)',
      'Verify CARO clause 3(i) — PPE: physical verification, title deeds, revaluation',
      'Verify CARO clause 3(ii) — Inventories: physical verification frequency',
      'Verify CARO clause 3(iii) — Loans granted; verify interest/principal receipt',
      'Verify CARO clause 3(vi) — Cost records maintenance',
      'Verify CARO clause 3(vii) — Statutory dues — disputed amounts',
      'Verify CARO clause 3(viii) — Unrecorded income surrendered under any scheme',
      'Verify CARO clause 3(xiv) — Internal audit — check appointment and reports',
      'Verify CARO clause 3(xv) — Non-cash transactions with directors',
      'Verify CARO clause 3(xx) — CSR compliance (if applicable)',
    ],
  },
  {
    sectionId: 'other-compliances',
    subgroup: 'Schedule III & Corporate Disclosures',
    items: [
      'Verify all required notes to accounts as per applicable Schedule III',
      'Check disclosure of CWIP ageing as per Schedule III amendment',
      'Check disclosures for Crypto currency / Virtual Digital Assets if applicable',
      'Verify disclosure for borrowings — purpose and utilisation (Sch III amendment)',
      'Check compliance with MSME disclosure requirements in Trade Payables note',
      'Verify ‘Ratios’ disclosure as per Schedule III amendment (8 ratios) if applicable',
      'Check analytical notes — revenue recognition policy, segment reporting etc.',
      'Verify equity disclosures — promoter holding, shares held by HUF etc.',
    ],
  },
  {
    sectionId: 'other-compliances',
    subgroup: 'Direct Tax, TDS & Payroll Statutory Dues',
    items: [
      'Obtain Form 26AS; reconcile with books of account',
      'Map refunds from refund orders / tax portal; reconcile with books',
      'Verify demand / refund status on Income Tax portal',
      'Check and verify TDS returns and challans; reconcile with books',
      'Check PF, ESIC, PT, LWF returns and challans; reconcile dues with books',
      'Reconcile statutory dues (PF, ESIC, PT) as per salary sheets with books',
      'Check all statutory dues deposited within statutory timelines',
    ],
  },
  {
    sectionId: 'other-compliances',
    subgroup: 'MSME & ROC Statutory Compliances',
    items: [
      'Identify MSME parties; verify 43B(h) disallowance for delayed payment',
      'Obtain MSME interest computation working for Trade Payables',
      'Obtain MSME interest computation in Finance Costs; verify 43B(h) compliance',
      'Check MSME-related receivables classification if applicable',
      'Check statutory forms (PAS-3 / SH-7) for capital changes',
      'Verify charge registration with ROC within statutory timelines (Long-Term Borrowings)',
      'Check charge registration with ROC (Short-Term Borrowings)',
    ],
  },
  {
    sectionId: 'other-compliances',
    subgroup: 'Customs & EPCG Compliances',
    items: [
      'Obtain EPCG licences and supporting documents',
      'Verify interest and duty computation from customs department for lapsed licences',
      'Obtain challans for Advance Custom Duty; map with purchase register',
      'Verify EDD Recoverable from customs portal; map with purchases',
      'Reconcile Import purchases with BOE summary from ICEGATE',
      'Verify EPCG Custom Duty computation from customs department',
    ],
  },
];

export const AUDIT_PROCEDURES: AuditProcedure[] = (() => {
  const result: AuditProcedure[] = [];
  const sectionCounters: Record<string, number> = {};

  for (const group of RAW_PROCEDURE_GROUPS) {
    for (const text of group.items) {
      sectionCounters[group.sectionId] = (sectionCounters[group.sectionId] || 0) + 1;
      const idx = sectionCounters[group.sectionId];
      result.push({
        id: `${group.sectionId}-${idx}`,
        sectionId: group.sectionId,
        subgroup: group.subgroup,
        text,
      });
    }
  }
  return result;
})();

export function createSampleEngagement(): {
  header: EngagementHeader;
  checklist: ChecklistState;
} {
  const header: EngagementHeader = {
    auditeeName: 'Meridian Precision Engineering Pvt. Ltd.',
    financialYear: 'FY 2025-26',
    teamMembersRaw: 'CA Neha Das, Mr Amit Sharma, Ms Riya Gupta',
  };

  const members = ['CA Neha Das', 'Mr Amit Sharma', 'Ms Riya Gupta'];
  const checklist: ChecklistState = {};

  AUDIT_PROCEDURES.forEach((proc, idx) => {
    const mod = idx % 10;
    if (mod <= 5) {
      checklist[proc.id] = {
        status: 'Completed',
        assignedTo: members[idx % members.length],
        remarks:
          idx === 0
            ? 'Verified against fixed asset register; useful lives align with Schedule II without deviation.'
            : idx === 1
              ? 'Depreciation recalculated across all asset blocks; variance nil (W/P Ref: PPE-02).'
              : '',
      };
    } else if (mod === 6 || mod === 7) {
      checklist[proc.id] = {
        status: 'In Progress',
        assignedTo: members[(idx + 1) % members.length],
        remarks: mod === 6 ? 'Awaiting final signed confirmation from client finance team.' : '',
      };
    } else if (mod === 8) {
      checklist[proc.id] = {
        status: 'Pending',
        assignedTo: members[(idx + 2) % members.length],
        remarks: '',
      };
    } else {
      checklist[proc.id] = {
        status: 'NA',
        assignedTo: members[idx % members.length],
        remarks: 'Not applicable to the entity for the current financial year.',
      };
    }
  });

  return { header, checklist };
}
