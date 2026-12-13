import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// Usa a pasta persistente se existir na env, senão usa a pasta local
const uploadDir = process.env.PERSISTENT_UPLOAD_DIR || path.join(__dirname, '../../public/uploads');
const defaultSubfolders = ['characters', 'stories', 'arenas', 'sprites'] as const;
const allowedMimeToExt: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
const allowedOriginalExts = new Set(['.jpg', '.jpeg', '.png', '.webp']);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
for (const sub of defaultSubfolders) {
  const dir = path.join(uploadDir, sub);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function hasValidImageMagicBytes(filePath: string, mimeType: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return false;

    if (mimeType === 'image/jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (mimeType === 'image/png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (mimeType === 'image/webp') {
      return (
        bytesRead >= 12 &&
        buf.toString('ascii', 0, 4) === 'RIFF' &&
        buf.toString('ascii', 8, 12) === 'WEBP'
      );
    }
    return false;
  } catch {
    return false;
  }
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const rawFolder =
      (typeof req.body?.folder === 'string' && req.body.folder.trim()) ||
      (typeof req.query?.folder === 'string' && req.query.folder.trim()) ||
      'characters';

    // Restringe estritamente às subpastas permitidas (evita criação arbitrária no disco)
    const safeFolder = (defaultSubfolders as readonly string[]).includes(rawFolder)
      ? rawFolder
      : 'characters';

    cb(null, path.join(uploadDir, safeFolder));
  },
  filename: (_req, file, cb) => {
    const ext = allowedMimeToExt[file.mimetype] || '.png';
    const filename = `${randomUUID()}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (_req, file, cb) => {
    const origExt = path.extname(file.originalname).toLowerCase();
    if (allowedMimeToExt[file.mimetype] && allowedOriginalExts.has(origExt)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de arquivo inválido. Apenas JPEG, PNG e WEBP são permitidos.'));
    }
  },
});

// Endpoint de Upload (autenticado)
router.post('/', authMiddleware, upload.single('avatar'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }

    if (!hasValidImageMagicBytes(req.file.path, req.file.mimetype)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // ignore cleanup failure
      }
      return res.status(400).json({ error: 'Conteúdo do arquivo inválido ou corrompido.' });
    }

    // Pega o diretório real onde o multer salvou o arquivo no disco
    const relativeDir = path.relative(uploadDir, req.file.destination).replace(/\\/g, '/');
    const safeFolder = relativeDir || 'characters';

    // Constrói a URL para acessar a imagem estaticamente
    const avatarUrl = `/uploads/${safeFolder}/${req.file.filename}`;

    return res.status(200).json({ url: avatarUrl });
  } catch (error) {
    console.error('Erro no upload físico:', error);
    return res.status(500).json({ error: 'Erro ao processar o upload da imagem.' });
  }
});

export default router;
