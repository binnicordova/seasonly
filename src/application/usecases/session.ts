import type { Progress } from '../../domain/progress/progress';

/** What a use case needs to know about the current user. */
export interface Session {
  progress: Progress;
  /** Null when anonymous sign-in failed (the app keeps working offline). */
  userId: string | null;
}

/** Fire-and-forget remote writes: the app is local-first and offline tolerant. */
export function background(p: Promise<unknown>, label: string): void {
  p.catch((e) => console.warn(`[db] ${label} failed`, e));
}
