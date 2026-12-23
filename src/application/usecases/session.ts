import type { Progress } from '../../domain/progress/progress';

/** What a use case needs to know about the current user. */
export interface Session {
  progress: Progress;
  /** Null only when the local id could not be read or saved (the app keeps working). */
  userId: string | null;
}

/** Fire-and-forget secondary writes (history, profile): a failure never blocks the UI. */
export function background(p: Promise<unknown>, label: string): void {
  p.catch((e) => console.warn(`[db] ${label} failed`, e));
}
