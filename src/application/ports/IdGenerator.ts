/** Source of new random ids (UUID v4 in production). */
export interface IdGenerator {
  randomUUID(): string;
}
