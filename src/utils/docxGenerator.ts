import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { AUDIT_PROCEDURES, AUDIT_SECTIONS } from '../data/procedures';
import { ChecklistState, EngagementHeader, ProcedureStatus } from '../types/audit';
import {
  computeOverallSummary,
  computeSectionSummaries,
  EMPTY_ENTRY,
  parseTeamMembers,
  resolveProcedureRemark,
} from './auditHelpers';
import { renderOverallDonutChart, renderSectionBreakdownBarChart } from './charts';

const NAVY = '0F2540';
const SLATE_DARK = '1E293B';
const SLATE_MUTED = '475569';
const BORDER_LIGHT = 'CBD5E1';
const SUBHEADER_BG = 'E8EFF7';
const ZEBRA_BG = 'F8FAFC';
const KPI_BG = 'F8FAFC';

function statusColorHex(status: ProcedureStatus | ''): string {
  switch (status) {
    case 'Completed':
      return '15803D';
    case 'In Progress':
      return 'B45309';
    case 'Pending':
      return 'B91C1C';
    case 'NA':
      return '475569';
    default:
      return '94A3B8';
  }
}

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: BORDER_LIGHT,
};

const CELL_BORDERS = {
  top: THIN_BORDER,
  bottom: THIN_BORDER,
  left: THIN_BORDER,
  right: THIN_BORDER,
};

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function sanitizeFilename(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9\s-_]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

export async function generateAuditWorkingPaperDocx(
  header: EngagementHeader,
  checklist: ChecklistState
): Promise<{ blob: Blob; fileName: string }> {
  const auditeeDisplay = header.auditeeName.trim() || 'Not Specified';
  const teamList = parseTeamMembers(header.teamMembersRaw);
  const teamDisplay = teamList.length > 0 ? teamList.join(', ') : 'Not Specified';
  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const overallSummary = computeOverallSummary(checklist);
  const sectionSummaries = computeSectionSummaries(checklist);

  // Render crisp 2x PNG charts for embedding on Page 1
  const donutChart = renderOverallDonutChart(overallSummary);
  const barChart = renderSectionBreakdownBarChart(sectionSummaries);

  // =========================================================================
  // PAGE 1: INFOGRAPHIC OVERVIEW PAGE
  // =========================================================================
  const page1Children: Array<Paragraph | Table> = [];

  // Title Banner Table
  page1Children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: NAVY, type: ShadingType.CLEAR },
              borders: NO_BORDERS,
              margins: { top: 200, bottom: 200, left: 260, right: 260 },
              children: [
                new Paragraph({
                  spacing: { after: 60 },
                  children: [
                    new TextRun({
                      text: 'AUDIT WORKING PAPER',
                      bold: true,
                      size: 32,
                      color: 'FFFFFF',
                      font: 'Calibri',
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Executive Engagement Overview & Status Summary  |  ${header.financialYear}`,
                      size: 20,
                      color: 'CBD5E1',
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  page1Children.push(new Paragraph({ spacing: { before: 140, after: 40 } }));

  // Engagement Details Metadata Table
  page1Children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 24, type: WidthType.PERCENTAGE },
              shading: { fill: SUBHEADER_BG, type: ShadingType.CLEAR },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: 'Name of Auditee',
                      bold: true,
                      size: 19,
                      color: NAVY,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 42, type: WidthType.PERCENTAGE },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: auditeeDisplay,
                      bold: true,
                      size: 20,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 16, type: WidthType.PERCENTAGE },
              shading: { fill: SUBHEADER_BG, type: ShadingType.CLEAR },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: 'Financial Year',
                      bold: true,
                      size: 19,
                      color: NAVY,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 18, type: WidthType.PERCENTAGE },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: header.financialYear,
                      bold: true,
                      size: 20,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              shading: { fill: SUBHEADER_BG, type: ShadingType.CLEAR },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: 'Audit Team Members',
                      bold: true,
                      size: 19,
                      color: NAVY,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: teamDisplay,
                      size: 19,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: { fill: SUBHEADER_BG, type: ShadingType.CLEAR },
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: 'Prepared On',
                      bold: true,
                      size: 19,
                      color: NAVY,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              borders: CELL_BORDERS,
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: generatedDate,
                      size: 19,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  page1Children.push(new Paragraph({ spacing: { before: 140, after: 40 } }));

  // Infographic 4-KPI Summary Strip
  const kpiCards: Array<{ label: string; count: number; color: string }> = [
    { label: 'Completed', count: overallSummary.Completed, color: '15803D' },
    { label: 'In Progress', count: overallSummary['In Progress'], color: 'B45309' },
    { label: 'Pending', count: overallSummary.Pending, color: 'B91C1C' },
    { label: 'Not Applicable (NA)', count: overallSummary.NA, color: '475569' },
  ];

  page1Children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: kpiCards.map(
            (card) =>
              new TableCell({
                width: { size: 25, type: WidthType.PERCENTAGE },
                shading: { fill: KPI_BG, type: ShadingType.CLEAR },
                borders: CELL_BORDERS,
                margins: { top: 100, bottom: 100, left: 120, right: 120 },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 30 },
                    children: [
                      new TextRun({
                        text: String(card.count),
                        bold: true,
                        size: 36,
                        color: card.color,
                        font: 'Calibri',
                      }),
                    ],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: card.label,
                        bold: true,
                        size: 17,
                        color: SLATE_MUTED,
                        font: 'Calibri',
                      }),
                    ],
                  }),
                ],
              })
          ),
        }),
      ],
    })
  );

  page1Children.push(new Paragraph({ spacing: { before: 120, after: 40 } }));

  // Embedded Donut Chart (Overall Status Summary)
  page1Children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              borders: CELL_BORDERS,
              margins: { top: 60, bottom: 60, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new ImageRun({
                      data: donutChart.bytes,
                      type: 'png',
                      transformation: {
                        width: 525,
                        height: Math.round((donutChart.height / donutChart.width) * 525),
                      },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  page1Children.push(new Paragraph({ spacing: { before: 100, after: 30 } }));

  // Embedded Per-Section Stacked Bar Chart
  page1Children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              borders: CELL_BORDERS,
              margins: { top: 60, bottom: 60, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new ImageRun({
                      data: barChart.bytes,
                      type: 'png',
                      transformation: {
                        width: 525,
                        height: Math.round((barChart.height / barChart.width) * 525),
                      },
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  // Page Break after Infographic Overview Page
  page1Children.push(
    new Paragraph({
      children: [new PageBreak()],
    })
  );

  // =========================================================================
  // FOLLOWING PAGES: DETAILED CHECKLIST SECTION BY SECTION
  // =========================================================================
  const detailChildren: Array<Paragraph | Table> = [];

  AUDIT_SECTIONS.forEach((section, secIndex) => {
    const sectionSummary = sectionSummaries[secIndex];
    const sectionProcedures = AUDIT_PROCEDURES.filter((p) => p.sectionId === section.id);

    // Start each subsequent section cleanly with breathing room (or new page for Balance Sheet/P&L etc. - let's use spacing so tables flow cleanly, and page break before major sections if needed; actually starting each section on a fresh page keeps audit working papers super tidy and professional!)
    if (secIndex > 0) {
      detailChildren.push(
        new Paragraph({
          children: [new PageBreak()],
        })
      );
    }

    // Section Title Heading
    detailChildren.push(
      new Paragraph({
        spacing: { before: 40, after: 60 },
        children: [
          new TextRun({
            text: `${secIndex + 1}. ${section.title}`,
            bold: true,
            size: 28,
            color: NAVY,
            font: 'Calibri',
          }),
        ],
      })
    );

    // Mandatory Section Summary Line stating how many procedures are Completed and how many are NA
    detailChildren.push(
      new Paragraph({
        spacing: { before: 0, after: 140 },
        children: [
          new TextRun({
            text: `Section Summary: `,
            bold: true,
            size: 19,
            color: SLATE_DARK,
            font: 'Calibri',
          }),
          new TextRun({
            text: `${sectionSummary.Completed} Completed`,
            bold: true,
            size: 19,
            color: '15803D',
            font: 'Calibri',
          }),
          new TextRun({
            text: `  |  `,
            size: 19,
            color: '94A3B8',
            font: 'Calibri',
          }),
          new TextRun({
            text: `${sectionSummary.NA} NA`,
            bold: true,
            size: 19,
            color: SLATE_MUTED,
            font: 'Calibri',
          }),
          new TextRun({
            text: `  (Total Procedures: ${sectionSummary.total} — ${sectionSummary['In Progress']} In Progress, ${sectionSummary.Pending} Pending${
              sectionSummary.unmarked > 0 ? `, ${sectionSummary.unmarked} Not Marked` : ''
            })`,
            size: 18,
            color: SLATE_MUTED,
            font: 'Calibri',
          }),
        ],
      })
    );

    // Build table rows with repeating header + clean sub-group banners
    const tableRows: TableRow[] = [];

    // Header Row
    tableRows.push(
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 7, type: WidthType.PERCENTAGE },
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 90, bottom: 90, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'S.No',
                    bold: true,
                    size: 18,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 38, type: WidthType.PERCENTAGE },
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 90, bottom: 90, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Audit Procedure',
                    bold: true,
                    size: 18,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 13, type: WidthType.PERCENTAGE },
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 90, bottom: 90, left: 80, right: 80 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'Status',
                    bold: true,
                    size: 18,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 90, bottom: 90, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Performed / Assigned By',
                    bold: true,
                    size: 18,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 26, type: WidthType.PERCENTAGE },
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 90, bottom: 90, left: 100, right: 100 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Remarks',
                    bold: true,
                    size: 18,
                    color: 'FFFFFF',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    let currentSubgroup = '';
    let serial = 0;

    for (const proc of sectionProcedures) {
      if (proc.subgroup !== currentSubgroup) {
        currentSubgroup = proc.subgroup;
        tableRows.push(
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                columnSpan: 5,
                shading: { fill: SUBHEADER_BG, type: ShadingType.CLEAR },
                borders: CELL_BORDERS,
                margins: { top: 70, bottom: 70, left: 110, right: 110 },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: currentSubgroup,
                        bold: true,
                        size: 18,
                        color: NAVY,
                        font: 'Calibri',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }

      serial += 1;
      const entry = checklist[proc.id] ?? EMPTY_ENTRY;
      const statusLabel = entry.status || 'Not Marked';
      const assignedLabel = entry.assignedTo.trim() || '—';
      const remarkText = resolveProcedureRemark(proc, entry);
      const isZebra = serial % 2 === 0;
      const rowShading = isZebra ? { fill: ZEBRA_BG, type: ShadingType.CLEAR } : undefined;

      tableRows.push(
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              shading: rowShading,
              borders: CELL_BORDERS,
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 75, bottom: 75, left: 70, right: 70 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: String(serial),
                      size: 17,
                      color: SLATE_MUTED,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: rowShading,
              borders: CELL_BORDERS,
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 75, bottom: 75, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: proc.text,
                      size: 18,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: rowShading,
              borders: CELL_BORDERS,
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 75, bottom: 75, left: 80, right: 80 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: statusLabel,
                      bold: Boolean(entry.status),
                      size: 17,
                      color: statusColorHex(entry.status),
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: rowShading,
              borders: CELL_BORDERS,
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 75, bottom: 75, left: 90, right: 90 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: assignedLabel,
                      size: 17,
                      color: entry.assignedTo.trim() ? SLATE_DARK : '94A3B8',
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              shading: rowShading,
              borders: CELL_BORDERS,
              verticalAlign: VerticalAlign.TOP,
              margins: { top: 75, bottom: 75, left: 100, right: 100 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: remarkText,
                      size: 17,
                      color: SLATE_DARK,
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    detailChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        rows: tableRows,
      })
    );
  });

  const doc = new Document({
    creator: 'Audit Working Paper Pro',
    title: `Audit Working Paper - ${auditeeDisplay} (${header.financialYear})`,
    description: `Audit checklist working paper for ${auditeeDisplay} for ${header.financialYear}`,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 900,
              right: 850,
              bottom: 900,
              left: 850,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 6, color: NAVY },
                },
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: `AUDIT WORKING PAPER  —  ${auditeeDisplay} (${header.financialYear})`,
                    bold: true,
                    size: 16,
                    color: NAVY,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    text: '          CONFIDENTIAL',
                    bold: true,
                    size: 15,
                    color: 'B45309',
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                border: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_LIGHT },
                },
                spacing: { before: 80 },
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Audit Working Paper Pro  |  For Internal Audit Documentation Only          Page ',
                    size: 16,
                    color: SLATE_MUTED,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: SLATE_MUTED,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    text: ' of ',
                    size: 16,
                    color: SLATE_MUTED,
                    font: 'Calibri',
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: SLATE_MUTED,
                    font: 'Calibri',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [...page1Children, ...detailChildren],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeAuditee = sanitizeFilename(header.auditeeName) || 'Working_Paper';
  const safeFY = header.financialYear.replace(/\s+/g, '_');
  const fileName = `Audit_Working_Paper_${safeAuditee}_${safeFY}.docx`;

  return { blob, fileName };
}
