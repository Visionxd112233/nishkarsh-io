import type { LedgerEntry } from '../engine/types';

export function formatDateTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatTimeRange(start: number, end: number): string {
  const datePart = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(start));

  const timeFmt = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} • ${timeFmt.format(new Date(start))} – ${timeFmt.format(new Date(end))}`;
}

export function formatRelativeDelta(targetTs: number, now: number): string {
  const diffMs = targetTs - now;
  const absMins = Math.round(Math.abs(diffMs) / 60_000);
  if (absMins < 60) {
    return diffMs >= 0 ? `in ${absMins}m` : `${absMins}m ago`;
  }
  const hours = Math.floor(absMins / 60);
  const mins = absMins % 60;
  const label = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  return diffMs >= 0 ? `in ${label}` : `${label} ago`;
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  // Formula-injection protection for spreadsheet exports
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportLedgerToCsv(
  memberName: string,
  entries: LedgerEntry[],
  balance: number
): void {
  const headers = [
    'Entry ID',
    'Timestamp',
    'Booking ID',
    'Type',
    'Skill Offer',
    'Amount (Credits)',
    'Note',
  ];

  const rows = entries.map((e) => [
    escapeCsvCell(e.id),
    escapeCsvCell(new Date(e.timestamp).toISOString()),
    escapeCsvCell(e.bookingId),
    escapeCsvCell(e.type),
    escapeCsvCell(e.offerTitle),
    escapeCsvCell(e.amount),
    escapeCsvCell(e.note),
  ]);

  rows.push([
    escapeCsvCell('SUMMARY'),
    escapeCsvCell(new Date().toISOString()),
    escapeCsvCell('-'),
    escapeCsvCell('BALANCE'),
    escapeCsvCell(`${memberName} (10 Base + Sum Ledger)`),
    escapeCsvCell(balance),
    escapeCsvCell('Reconciled'),
  ]);

  const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `skillswap-ledger-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
