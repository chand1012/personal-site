import { cache } from "react";
import { withRedis } from "@/lib/redis";
import type { GitHubStats } from "@/lib/github-stats";

// Deduplicate reads across components during a single page regeneration.
export const getCachedStats = cache(async function getCachedStats(
  username: string,
): Promise<GitHubStats | null> {
  try {
    const data = await withRedis((redis) =>
      redis.get(`github:stats:${username}`),
    );
    return data ? (JSON.parse(data) as GitHubStats) : null;
  } catch (error) {
    console.warn(
      "[Cache] GitHub stats unavailable",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
});
