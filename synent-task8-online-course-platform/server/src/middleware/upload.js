import fs from 'node:fs';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import multer from 'multer';

const serverDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const privateUploadDirectory = path.join(serverDirectory, 'uploads', 'private');
fs.mkdirSync(privateUploadDirectory, { recursive: true });

const allowedExtensions = new Set([
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.txt', '.md', '.csv', '.zip', '.png', '.jpg', '.jpeg'
]);

const storage = multer.diskStorage({
  destination: privateUploadDirectory,
  filename: (_req, _file, callback) => callback(null, randomUUID())
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension)) {
      const error = new Error('Upload a PDF, Office document, text file, ZIP, or image.');
      error.status = 400;
      return callback(error);
    }

    callback(null, true);
  }
});

export function fileDetails(file) {
  if (!file) return null;
  return {
    storageName: file.filename,
    originalName: path.basename(file.originalname),
    mimeType: file.mimetype,
    size: file.size
  };
}

export async function removeUploadedFile(file) {
  if (!file) return;
  try {
    await unlink(file.path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
