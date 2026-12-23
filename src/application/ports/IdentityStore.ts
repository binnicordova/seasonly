/** Where the device-local user id is kept between launches. */
export interface IdentityStore {
  /** The saved id, or null on first launch. */
  load(): Promise<string | null>;
  save(userId: string): Promise<void>;
}
