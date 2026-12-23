import type { Progress } from '../../domain/progress/progress';

/** Device-local app progress (onboarding, latest result, who referred us). */
export interface ProgressRepository {
  /** Returns the saved progress, or the initial progress when nothing is saved or it can't be read. */
  load(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
}
