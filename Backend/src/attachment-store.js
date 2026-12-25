// SPDX-License-Identifier: AGPL-3.0-or-later
// Persistent receipt storage. Configure S3_ENDPOINT/BUCKET/ACCESS_KEY_ID/SECRET_ACCESS_KEY
// for Cloudflare R2 (or another S3-compatible object store). Local disk remains for development.
import fs from "node:fs/promises";
import path from "node:path";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadBucketCommand } from "@aws-sdk/client-s3";

const root = process.env.ATTACHMENTS_ROOT || "/data/attachments";
const bucket = process.env.S3_BUCKET;
const endpoint = process.env.S3_ENDPOINT;
const s3Config = {
  bucket,
  endpoint,
  accessKeyId: process.env.S3_ACCESS_KEY_ID,
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
};
const s3Configured = Object.values(s3Config).every(value => typeof value === "string" && value.trim());
const isProduction = String(process.env.NODE_ENV || "").toLowerCase() === "production";
// Never silently fall back to ephemeral container storage in production.
// A misconfigured bucket must stop startup before financial receipts are accepted.
if (isProduction && !s3Configured) {
  throw new Error("FATAL: configure S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY for persistent receipt storage");
}
const useS3 = s3Configured;
const client = useS3 ? new S3Client({
  region: process.env.S3_REGION || "auto", endpoint, forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY },
}) : null;
function safeKey(key) {
  const normalized = String(key || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized || normalized.split("/").some(x => !x || x === "." || x === "..")) throw new Error("Invalid attachment key");
  return normalized;
}
export function attachmentStorageMode() { return useS3 ? "s3" : "local"; }
export async function verifyAttachmentStorage() {
  if (useS3) await client.send(new HeadBucketCommand({ Bucket: bucket }));
}
export async function putAttachment(key, body, contentType = "application/octet-stream") {
  key = safeKey(key); const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
  if (useS3) { await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentType: contentType })); return; }
  const target = path.join(root, key); await fs.mkdir(path.dirname(target), { recursive: true }); await fs.writeFile(target, data);
}
export async function getAttachment(key) {
  key = safeKey(key);
  if (useS3) {
    const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const chunks = []; for await (const chunk of result.Body) chunks.push(Buffer.from(chunk)); return Buffer.concat(chunks);
  }
  return fs.readFile(path.join(root, key));
}
export async function deleteAttachment(key) {
  if (!key) return; key = safeKey(key);
  if (useS3) { await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })); return; }
  try { await fs.unlink(path.join(root, key)); } catch (e) { if (e.code !== "ENOENT") throw e; }
}
