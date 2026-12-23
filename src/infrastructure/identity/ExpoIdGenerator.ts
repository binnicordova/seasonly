import { randomUUID } from 'expo-crypto';
import type { IdGenerator } from '../../application/ports/IdGenerator';

/** UUID v4 from expo-crypto (cryptographically secure, included in Expo Go). */
export const expoIdGenerator: IdGenerator = { randomUUID };
