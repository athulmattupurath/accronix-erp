import { drizzle } from 'drizzle-orm/d1';
import * as schema from '../../db/schema/index.js';

import type { WorkerEnv } from './env.js';

export function getDb(env: WorkerEnv) {
  return drizzle(env.DB, { schema });
}
