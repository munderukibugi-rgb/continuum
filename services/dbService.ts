
import { User, DailyEntry, WeeklySummary } from '../types';

const STORAGE_KEYS = {
  USER: 'ic_user',
  ENTRIES: 'ic_entries',
  SUMMARIES: 'ic_summaries'
};

export const dbService = {
  getUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },
  saveUser: (user: User) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },
  getEntries: (): DailyEntry[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    return data ? JSON.parse(data) : [];
  },
  saveEntry: (entry: DailyEntry) => {
    const entries = dbService.getEntries();
    const existingIndex = entries.findIndex(e => e.date === entry.date);
    if (existingIndex >= 0) {
      entries[existingIndex] = entry;
    } else {
      entries.push(entry);
    }
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  },
  getEntryByDate: (date: string): DailyEntry | undefined => {
    return dbService.getEntries().find(e => e.date === date);
  },
  getSummaries: (): WeeklySummary[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SUMMARIES);
    return data ? JSON.parse(data) : [];
  },
  saveSummary: (summary: WeeklySummary) => {
    const summaries = dbService.getSummaries();
    summaries.push(summary);
    localStorage.setItem(STORAGE_KEYS.SUMMARIES, JSON.stringify(summaries));
  },
  reset: () => {
    localStorage.clear();
  }
};
