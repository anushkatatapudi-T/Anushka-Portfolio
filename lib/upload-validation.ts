export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export function validateUpload(name: string, type: string, bytes: Buffer): string | null {
  if (!bytes.length || bytes.length > MAX_UPLOAD_BYTES) return 'Files must be between 1 byte and 5 MB';
  const extension = name.split('.').pop()?.toLowerCase();
  const valid =
    (extension === 'png' && type === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) ||
    (['jpg','jpeg'].includes(extension || '') && type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
    (extension === 'webp' && type === 'image/webp' && bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP') ||
    (extension === 'pdf' && type === 'application/pdf' && bytes.toString('ascii',0,5) === '%PDF-');
  return valid ? null : 'Use a valid PNG, JPEG, WebP or PDF matching its file extension';
}
