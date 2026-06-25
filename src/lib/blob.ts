import { put, del } from '@vercel/blob';
import { nanoid } from 'nanoid';

/** Uploads a book cover image to Vercel Blob and returns its public URL. */
export async function uploadCoverImage(file: Buffer, originalName: string, contentType: string) {
  const ext = originalName.split('.').pop() || 'jpg';
  const key = `covers/${nanoid(12)}.${ext}`;
  const blob = await put(key, file, {
    access: 'public',
    contentType,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return blob.url;
}

export async function deleteCoverImage(url: string) {
  await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
}
