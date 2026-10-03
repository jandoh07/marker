import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { env } from '../config/env.ts';

const endpoint =
  env.S3_ENDPOINT || `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

export const r2Client = new S3Client({
  region: 'auto',
  endpoint,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
  forcePathStyle: !!env.S3_ENDPOINT, // Required for MinIO
});

const R2_BUCKET = env.R2_BUCKET_NAME;

/**
 * Upload a file buffer to R2.
 * @param key   Object key (e.g. "resources/<offeringId>/<uuid>-filename.pdf")
 * @param body  File buffer
 * @param contentType  MIME type
 * @returns The public URL of the uploaded object
 */
export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );

  return getR2Url(key);
}

export async function generatePresignedUrl(
  key: string,
  contentType: string,
  maxSizeBytes: number = 50 * 1024 * 1024,
) {
  const { url, fields } = await createPresignedPost(r2Client, {
    Bucket: R2_BUCKET,
    Key: key,
    Conditions: [
      ['content-length-range', 0, maxSizeBytes],
      ['eq', '$Content-Type', contentType],
    ],
    Fields: {
      'Content-Type': contentType,
    },
    Expires: 600, // 10 minutes
  });

  return { url, fields };
}

export async function deleteFromR2(key: string): Promise<void> {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
    }),
  );
}

export function getR2Url(key: string): string {
  if (env.R2_PUBLIC_URL) {
    return `${env.R2_PUBLIC_URL}/${key}`;
  }

  if (env.S3_ENDPOINT) {
    const publicEndpoint = env.S3_ENDPOINT.replace('//minio:', '//localhost:');
    return `${publicEndpoint}/${R2_BUCKET}/${key}`;
  }

  return `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`;
}

/**
 * Extract the R2 object key from a full URL.
 * Works with both R2_PUBLIC_URL and direct endpoint URLs.
 */
export function extractR2Key(fileUrl: string): string | null {
  if (env.R2_PUBLIC_URL && fileUrl.startsWith(env.R2_PUBLIC_URL)) {
    return fileUrl.slice(env.R2_PUBLIC_URL.length + 1); // +1 for the "/"
  }

  const publicEndpoint = env.S3_ENDPOINT
    ? env.S3_ENDPOINT.replace('//minio:', '//localhost:')
    : null;

  const prefixes = [
    env.S3_ENDPOINT ? `${env.S3_ENDPOINT}/${R2_BUCKET}/` : null,
    publicEndpoint ? `${publicEndpoint}/${R2_BUCKET}/` : null,
    `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/`,
  ].filter(Boolean) as string[];

  for (const prefix of prefixes) {
    if (fileUrl.startsWith(prefix)) {
      return fileUrl.slice(prefix.length);
    }
  }

  return null;
}
