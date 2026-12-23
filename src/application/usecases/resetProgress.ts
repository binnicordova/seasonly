import { INITIAL_PROGRESS, type Progress } from '../../domain/progress/progress';
import type { AppServices } from '../ports/AppServices';

export async function resetProgress(deps: Pick<AppServices, 'progress'>): Promise<Progress> {
  await deps.progress.save(INITIAL_PROGRESS);
  return INITIAL_PROGRESS;
}
