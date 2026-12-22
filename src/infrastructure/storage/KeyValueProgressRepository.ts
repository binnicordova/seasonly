import type { KeyValueStore } from '../../application/ports/KeyValueStore';
import type { ProgressRepository } from '../../application/ports/ProgressRepository';
import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';

const STORAGE_KEY = 'seasonly:app:v1';

export function createProgressRepository(store: KeyValueStore): ProgressRepository {
  return {
    async load() {
      try {
        const raw = await store.getItem(STORAGE_KEY);
        if (raw) return { ...INITIAL_PROGRESS, ...(JSON.parse(raw) as Partial<Progress>) };
      } catch (e) {
        console.warn('[state] failed to read local state', e);
      }
      return INITIAL_PROGRESS;
    },
    async save(progress) {
      await store.setItem(STORAGE_KEY, JSON.stringify(progress));
    },
  };
}
