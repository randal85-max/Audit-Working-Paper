import { SectionSummary, StatusCounts } from '../types/audit';
import { ThemeId } from '../types/theme';

export interface RenderedChartAsset {
  dataUrl: string;
  bytes: Uint8Array;
  width: number;
  height: number;
}

interface ChartPalette {
  Completed: string;
  'In Progress': string;
  Pending: string;
  NA: string;
  unmarked: string;
  trackBg: string;
  gridLine: string;
  axisTick: string;
  ink: string;
  muted: string;
  heading: string;
  surface: string;
  separator: string;
  barLabel: string;
}

const CHART_PALETTES: Record<ThemeId, ChartPalette> = {
  light: {
    Completed: '#15803D',
    'In Progress': '#D97706',
    Pending: '#DC2626',
    NA: '#64748B',
    unmarked: '#E2E8F0',
    trackBg: '#F1F5F9',
    gridLine: '#F1F5F9',
    axisTick: '#94A3B8',
    ink: '#0F172A',
    muted: '#475569',
    heading: '#0F2540',
    surface: '#FFFFFF',
    separator: '#FFFFFF',
    barLabel: '#FFFFFF',
  },
  paper: {
    Completed: '#166534',
    'In Progress': '#B45309',
    Pending: '#B91C1C',
    NA: '#78716C',
    unmarked: '#E5DFD3',
    trackBg: '#ECE6DA',
    gridLine: '#ECE6DA',
    axisTick: '#78716C',
    ink: '#1C1917',
    muted: '#57534E',
    heading: '#233344',
    surface: '#FCFBF7',
    separator: '#FCFBF7',
    barLabel: '#FFFFFF',
  },
  dark: {
    Completed: '#22C55E',
    'In Progress': '#F59E0B',
    Pending: '#EF4444',
    NA: '#94A3B8',
    unmarked: '#263145',
    trackBg: '#1B2333',
    gridLine: '#1F2A3E',
    axisTick: '#94A3B8',
    ink: '#F1F5F9',
    muted: '#94A3B8',
    heading: '#F8FAFC',
    surface: '#131926',
    separator: '#131926',
    barLabel: '#0B0F17',
  },
  midnight: {
    Completed: '#22C55E',
    'In Progress': '#F59E0B',
    Pending: '#F43F5E',
    NA: '#94A3B8',
    unmarked: '#21395C',
    trackBg: '#152842',
    gridLine: '#1B3252',
    axisTick: '#8FB3DB',
    ink: '#EFF6FF',
    muted: '#8FB3DB',
    heading: '#FFFFFF',
    surface: '#0E1C2F',
    separator: '#0E1C2F',
    barLabel: '#07111F',
  },
};

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Renders an executive high-DPI Donut Chart for overall audit status distribution.
 * Defaults to 'light' so Word (.docx) embedded charts always print cleanly on white paper.
 */
export function renderOverallDonutChart(
  summary: StatusCounts,
  theme: ThemeId = 'light'
): RenderedChartAsset {
  const COLORS = CHART_PALETTES[theme];
  const logicalWidth = 640;
  const logicalHeight = 310;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Clean surface canvas
  ctx.fillStyle = COLORS.surface;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  // Title
  ctx.fillStyle = COLORS.heading;
  ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Overall Audit Status Distribution', 20, 16);

  const markedTotal =
    summary.Completed + summary['In Progress'] + summary.Pending + summary.NA;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '400 12px "Public Sans", Arial, sans-serif';
  ctx.fillText(
    `${markedTotal} of ${summary.total} procedures updated across all five audit areas`,
    20,
    38
  );

  const cx = 148;
  const cy = 182;
  const outerRadius = 96;
  const innerRadius = 60;

  const segments: Array<{ label: string; value: number; color: string }> = [
    { label: 'Completed', value: summary.Completed, color: COLORS.Completed },
    { label: 'In Progress', value: summary['In Progress'], color: COLORS['In Progress'] },
    { label: 'Pending', value: summary.Pending, color: COLORS.Pending },
    { label: 'NA', value: summary.NA, color: COLORS.NA },
  ];

  const chartDenominator = markedTotal > 0 ? markedTotal : 1;

  if (markedTotal === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2, true);
    ctx.fillStyle = COLORS.unmarked;
    ctx.fill();
  } else {
    let startAngle = -Math.PI / 2;
    for (const seg of segments) {
      if (seg.value <= 0) continue;
      const sliceAngle = (seg.value / chartDenominator) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, startAngle, endAngle);
      ctx.arc(cx, cy, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();

      const activeCount = segments.filter((s) => s.value > 0).length;
      if (activeCount > 1) {
        ctx.strokeStyle = COLORS.separator;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      startAngle = endAngle;
    }
  }

  // Center ring KPI
  const completionPct =
    markedTotal > 0
      ? Math.round(((summary.Completed + summary.NA) / summary.total) * 100)
      : 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.heading;
  ctx.font = '700 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`${completionPct}%`, cx, cy - 8);

  ctx.fillStyle = COLORS.muted;
  ctx.font = '500 11px "Public Sans", Arial, sans-serif';
  ctx.fillText('Done / NA', cx, cy + 16);

  // Right-side clean structured legend table
  const legendX = 290;
  let legendY = 92;
  const rowHeight = 42;

  for (const seg of segments) {
    const pct =
      summary.total > 0 ? ((seg.value / summary.total) * 100).toFixed(1) : '0.0';

    drawRoundedRect(ctx, legendX, legendY + 4, 14, 14, 3);
    ctx.fillStyle = seg.color;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 13.5px "Public Sans", Arial, sans-serif';
    ctx.fillText(seg.label, legendX + 24, legendY + 3);

    const barW = 190;
    const barH = 5;
    const barY = legendY + 24;
    drawRoundedRect(ctx, legendX + 24, barY, barW, barH, 2.5);
    ctx.fillStyle = COLORS.trackBg;
    ctx.fill();

    const fillW =
      summary.total > 0
        ? Math.max(seg.value > 0 ? 4 : 0, (seg.value / summary.total) * barW)
        : 0;
    if (fillW > 0) {
      drawRoundedRect(ctx, legendX + 24, barY, fillW, barH, 2.5);
      ctx.fillStyle = seg.color;
      ctx.fill();
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.heading;
    ctx.font = '700 14px "IBM Plex Mono", monospace';
    ctx.fillText(String(seg.value), logicalWidth - 78, legendY + 2);

    ctx.fillStyle = COLORS.muted;
    ctx.font = '400 12px "IBM Plex Mono", monospace';
    ctx.fillText(`${pct}%`, logicalWidth - 20, legendY + 4);

    legendY += rowHeight;
  }

  if (summary.unmarked > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.muted;
    ctx.font = '400 11.5px "Public Sans", Arial, sans-serif';
    ctx.fillText(
      `Not yet marked: ${summary.unmarked} procedure${summary.unmarked === 1 ? '' : 's'}`,
      legendX + 24,
      legendY + 4
    );
  }

  const dataUrl = canvas.toDataURL('image/png');
  return {
    dataUrl,
    bytes: dataUrlToUint8Array(dataUrl),
    width: logicalWidth,
    height: logicalHeight,
  };
}

/**
 * Renders a high-DPI Horizontal Stacked Bar Chart showing the 4 status counts for each of the 5 audit sections.
 * Defaults to 'light' so Word (.docx) embedded charts always print cleanly on white paper.
 */
export function renderSectionBreakdownBarChart(
  sections: SectionSummary[],
  theme: ThemeId = 'light'
): RenderedChartAsset {
  const COLORS = CHART_PALETTES[theme];
  const logicalWidth = 640;
  const logicalHeight = 330;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  ctx.fillStyle = COLORS.surface;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  // Header
  ctx.fillStyle = COLORS.heading;
  ctx.font = '700 16px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Section-Wise Status Breakdown', 20, 14);

  // Compact top legend
  const legendItems = [
    { label: 'Completed', color: COLORS.Completed },
    { label: 'In Progress', color: COLORS['In Progress'] },
    { label: 'Pending', color: COLORS.Pending },
    { label: 'NA', color: COLORS.NA },
    { label: 'Unmarked', color: COLORS.unmarked },
  ];

  let lx = 20;
  const ly = 42;
  ctx.font = '500 11.5px "Public Sans", Arial, sans-serif';
  for (const item of legendItems) {
    drawRoundedRect(ctx, lx, ly + 1, 10, 10, 2);
    ctx.fillStyle = item.color;
    ctx.fill();

    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = 'left';
    ctx.fillText(item.label, lx + 15, ly);
    lx += ctx.measureText(item.label).width + 32;
  }

  // Bar layout
  const labelColWidth = 172;
  const chartLeft = 20 + labelColWidth;
  const chartRight = logicalWidth - 118;
  const maxBarWidth = chartRight - chartLeft;
  const maxSectionTotal = Math.max(...sections.map((s) => s.total), 1);

  const startY = 74;
  const rowGap = 48;
  const barHeight = 24;

  // Vertical reference gridlines
  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 1;
  const gridSteps = 4;
  for (let i = 0; i <= gridSteps; i += 1) {
    const gx = chartLeft + (maxBarWidth / gridSteps) * i;
    ctx.beginPath();
    ctx.moveTo(gx, startY - 8);
    ctx.lineTo(gx, startY + sections.length * rowGap - 14);
    ctx.stroke();

    const tickVal = Math.round((maxSectionTotal / gridSteps) * i);
    ctx.fillStyle = COLORS.axisTick;
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(tickVal), gx, startY + sections.length * rowGap - 8);
  }

  sections.forEach((sec, idx) => {
    const y = startY + idx * rowGap;

    ctx.fillStyle = COLORS.ink;
    ctx.font = '600 12px "Public Sans", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (sec.title === 'Accounting Standard Compliance') {
      ctx.fillText('Accounting Standard', 20, y + barHeight / 2 - 7);
      ctx.fillText('Compliance', 20, y + barHeight / 2 + 8);
    } else {
      ctx.fillText(sec.title, 20, y + barHeight / 2);
    }

    const sectionBarWidth = Math.max(
      12,
      (sec.total / maxSectionTotal) * maxBarWidth
    );

    drawRoundedRect(ctx, chartLeft, y, sectionBarWidth, barHeight, 4);
    ctx.fillStyle = COLORS.unmarked;
    ctx.fill();

    const statusSegments = [
      { count: sec.Completed, color: COLORS.Completed },
      { count: sec['In Progress'], color: COLORS['In Progress'] },
      { count: sec.Pending, color: COLORS.Pending },
      { count: sec.NA, color: COLORS.NA },
    ];

    let curX = chartLeft;
    for (const seg of statusSegments) {
      if (seg.count <= 0) continue;
      const segW = (seg.count / sec.total) * sectionBarWidth;
      ctx.fillStyle = seg.color;
      ctx.fillRect(curX, y, segW, barHeight);

      if (segW >= 20) {
        ctx.fillStyle = COLORS.barLabel;
        ctx.font = '700 10.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(seg.count), curX + segW / 2, y + barHeight / 2 + 0.5);
      }

      curX += segW;
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(
      `C:${sec.Completed} P:${sec.Pending}`,
      chartRight + 12,
      y + barHeight / 2 - 6
    );
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(
      `IP:${sec['In Progress']} NA:${sec.NA}`,
      chartRight + 12,
      y + barHeight / 2 + 7
    );
  });

  const dataUrl = canvas.toDataURL('image/png');
  return {
    dataUrl,
    bytes: dataUrlToUint8Array(dataUrl),
    width: logicalWidth,
    height: logicalHeight,
  };
}
