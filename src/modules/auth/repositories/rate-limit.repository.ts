import "server-only";

import { QueryTypes, type Transaction } from "sequelize";

import { getSequelize } from "@/lib/db/sequelize";

export type RateLimitBucketUpdate = {
  bucketHash: string;
  windowSeconds: number;
};

export type RateLimitBucketResult = {
  hits: number;
  retryAfterSeconds: number;
};

type ReturnedBucketRow = {
  hits: number;
  retry_after_seconds: number;
};

const MAX_EXPIRED_ROWS_PER_CLEANUP = 100;

export async function incrementBucketsAndCleanup(
  bucketUpdates: RateLimitBucketUpdate[],
): Promise<RateLimitBucketResult[]> {
  const sequelize = getSequelize();

  return sequelize.transaction(async (transaction: Transaction) => {
    const results: RateLimitBucketResult[] = [];

    for (const update of bucketUpdates) {
      const rows = await sequelize.query<ReturnedBucketRow>(
        `INSERT INTO auth_rate_limits
          (bucket_hash, hits, window_started_at, expires_at, created_at, updated_at)
         VALUES
          (:bucketHash, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + make_interval(secs => :windowSeconds), CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (bucket_hash) DO UPDATE SET
          hits = CASE WHEN auth_rate_limits.expires_at <= CURRENT_TIMESTAMP THEN 1 ELSE auth_rate_limits.hits + 1 END,
          window_started_at = CASE WHEN auth_rate_limits.expires_at <= CURRENT_TIMESTAMP THEN CURRENT_TIMESTAMP ELSE auth_rate_limits.window_started_at END,
          expires_at = CASE WHEN auth_rate_limits.expires_at <= CURRENT_TIMESTAMP
            THEN CURRENT_TIMESTAMP + make_interval(secs => :windowSeconds)
            ELSE auth_rate_limits.expires_at
          END,
          updated_at = CURRENT_TIMESTAMP
         RETURNING hits,
          GREATEST(1, CEIL(EXTRACT(EPOCH FROM (expires_at - CURRENT_TIMESTAMP)))::integer) AS retry_after_seconds`,
        {
          replacements: update,
          transaction,
          type: QueryTypes.SELECT,
        },
      );

      const row = rows[0];
      if (!row) throw new Error("Rate-limit update returned no row.");
      results.push({ hits: Number(row.hits), retryAfterSeconds: Number(row.retry_after_seconds) });
    }

    await sequelize.query(
      `WITH expired AS (
         SELECT bucket_hash
         FROM auth_rate_limits
         WHERE expires_at <= CURRENT_TIMESTAMP
         ORDER BY expires_at
         LIMIT :cleanupLimit
         FOR UPDATE SKIP LOCKED
       )
       DELETE FROM auth_rate_limits AS buckets
       USING expired
       WHERE buckets.bucket_hash = expired.bucket_hash`,
      { replacements: { cleanupLimit: MAX_EXPIRED_ROWS_PER_CLEANUP }, transaction },
    );

    // Returning a rejected decision instead of throwing ensures counters commit on 429 paths.
    return results;
  });
}
