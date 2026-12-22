export interface UserIdentity {
  /** Returns a stable anonymous user id (creates one on first call). */
  getUserId(): Promise<string>;
}
