import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always resolve to <repo>/server/uploads regardless of process.cwd()
export const SERVER_ROOT_DIR = path.resolve(__dirname, '../..');
export const UPLOADS_DIR = path.resolve(SERVER_ROOT_DIR, 'uploads');

export const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  return UPLOADS_DIR;
};

export const resolveUploadPath = (filename) => {
  return path.resolve(UPLOADS_DIR, path.basename(filename));
};
