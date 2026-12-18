import { z } from 'zod';
import { UuidSchema } from '../common';

/** The largest file a member can send: 10 MB, in bytes. */
export const FILE_MAX_SIZE = 10 * 1024 * 1024;

/** The file types a member can send: PNG, JPEG and PDF (issue #6). */
export const FILE_MIME_TYPES: readonly string[] = ['image/png', 'image/jpeg', 'application/pdf'];

/** What the API answers after an upload. */
export const UploadedFileSchema = z.object({ id: UuidSchema });
