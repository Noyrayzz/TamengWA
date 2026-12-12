import type { ScanHistoryItem } from '../types';

const STORAGE_KEY = 'tamengwa_scan_history_v1';
const MAX_HISTORY_ITEMS = 12;

export function loadScanHistory(): ScanHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScanHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveScanToHistory(item: ScanHistoryItem): ScanHistoryItem[] {
  const existing = loadScanHistory().filter((entry) => entry.id !== item.id);
  const next = [item, ...existing].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // If localStorage quota is tight, strip previewImage from older entries and retry
    const trimmed = next.map((entry, idx) =>
      idx > 2 ? { ...entry, previewImage: undefined } : entry
    );
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch {
      return next;
    }
  }
  return next;
}

export function deleteScanFromHistory(id: string): ScanHistoryItem[] {
  const next = loadScanHistory().filter((entry) => entry.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function clearScanHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
