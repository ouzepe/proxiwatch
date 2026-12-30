import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import express, { Router } from 'express';

import { UPLOADS_DIR } from '../../lib/paths.js';
import { absoluteUrl } from '../../lib/urls.js';
import { requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error.js';

const EXTENSIONS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' };
const MAX_BYTES = 8 * 1024 * 1024;

/** Signature des formats acceptés, pour refuser un fichier qui ne serait pas une image. */
function looksLikeImage(buf: Buffer, type: string): boolean {
  if (type === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8;
  if (type === 'image/png') return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (type === 'image/webp') return buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP';
  if (type === 'image/heic') return buf.subarray(4, 8).toString() === 'ftyp';
  return false;
}

export const uploadRoutes = Router();

/**
 * Envoi d'une photo : corps brut de l'image (Content-Type image/jpeg, image/png…).
 * Renvoie `path` (à transmettre dans les formulaires) et `url` (aperçu).
 */
uploadRoutes.post(
  '/uploads',
  requireAuth,
  express.raw({ type: 'image/*', limit: MAX_BYTES }),
  async (req, res) => {
    const type = (req.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();
    const ext = EXTENSIONS[type];
    const body = req.body as unknown;
    if (!ext || !Buffer.isBuffer(body) || body.length === 0) {
      throw new HttpError(415, 'unsupported_media_type', 'Formats acceptés : JPEG, PNG, WebP, HEIC');
    }
    if (!looksLikeImage(body, type)) throw new HttpError(400, 'invalid_image', 'Le fichier n’est pas une image valide');

    const dir = join(UPLOADS_DIR, 'users');
    await mkdir(dir, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    await writeFile(join(dir, name), body);
    const path = `/uploads/users/${name}`;
    res.status(201).json({ path, url: absoluteUrl(req, path) });
  },
);
