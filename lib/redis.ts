import Redis from "ioredis";

// Reads only happen on page/image regeneration. Close after each operation so
// outages never leave a background reconnect loop or a queue of stale reads.
export async function withRedis<T>(operation: (redis: Redis) => Promise<T>) {
  const redis = new Redis(process.env.REDIS_URI || "redis://localhost:6379", {
    lazyConnect: true,
    connectTimeout: 2000,
    commandTimeout: 3000,
    maxRetriesPerRequest: 0,
    retryStrategy: () => null,
  });
  // The caller handles the rejected command and logs the failure once.
  redis.on("error", () => {});
  try {
    return await operation(redis);
  } finally {
    redis.disconnect();
  }
}
