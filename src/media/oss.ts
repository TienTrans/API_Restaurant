import * as multer from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import envConfig from 'src/config';
import { randomId } from 'src/utils/helpers';

const UPLOAD_ROOT = envConfig.UPLOAD_FOLDER || 'uploads';

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function safeBaseName(name: string) {
  return name.replace(/[^a-zA-Z0-9-_]+/g, '_').replace(/^_+|_+$/g, '');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const uploadDir = path.resolve(UPLOAD_ROOT);
      ensureDir(uploadDir);
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, '');
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    const uniqueId = randomId();
    const id = uniqueId + ext;
    cb(null, id);
  },
});

export default storage;
