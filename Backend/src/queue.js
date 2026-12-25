// SPDX-License-Identifier: AGPL-3.0-or-later
import { Queue } from "bullmq";

// Supports local Redis (host/port) and managed Redis providers that
// supply a rediss:// URL (TLS), such as Upstash.
const redisUrl = process.env.REDIS_URL;
const connection = redisUrl
  ? (() => {
      const u = new URL(redisUrl);
      return {
        host: u.hostname,
        port: Number(u.port || 6379),
        username: u.username ? decodeURIComponent(u.username) : undefined,
        password: u.password ? decodeURIComponent(u.password) : undefined,
        ...(u.protocol === "rediss:" ? { tls: {} } : {}),
        maxRetriesPerRequest: null,
      };
    })()
  : {
      host: process.env.REDIS_HOST || "redis",
      port: Number(process.env.REDIS_PORT || 6379),
      ...(process.env.REDIS_TLS === "true" ? { tls: {} } : {}),
      maxRetriesPerRequest: null,
    };

export const syncQueue = new Queue("sync", { connection });
export const mailQueue = new Queue("mail", { connection });

export async function enqueueSync({ userId, itemId, kind = "transactions" }) {
  return syncQueue.add(
    `sync-${kind}-${itemId}`,
    { userId, itemId, kind },
    { attempts: 3, backoff: { type: "exponential", delay: 5000 }, removeOnComplete: 100, removeOnFail: 500 }
  );
}

export async function enqueueMail(payload) {
  return mailQueue.add("send", payload, {
    attempts: 5, backoff: { type: "exponential", delay: 30_000 },
    removeOnComplete: 100, removeOnFail: 500,
  });
}